import { ApiResponseHelper } from "@/lib/api-response";
import { computedCredPoints, totalExpComputation } from "@/lib/computations";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const extMap: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    // Authorize user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const contentType = (req.headers.get("content-type") ?? "")
      .split(";")[0]
      .trim()
      .toLowerCase();
    let gameId: string | null = null;
    let questExp = 0;
    let gameTitle: string | null = null;
    let proofProvided = false;
    let file: File | null = null;

    if (
      contentType === "multipart/form-data" ||
      contentType === "application/x-www-form-urlencoded"
    ) {
      const formData = await req.formData();
      const formGameId = formData.get("gameId");
      const formTitle = formData.get("title");
      const formFile = formData.get("file");

      gameId = typeof formGameId === "string" ? formGameId : null;
      questExp = Number(formData.get("exp") ?? 0);
      gameTitle = typeof formTitle === "string" ? formTitle : null;
      proofProvided = formData.get("proofProvided") === "true";
      file = proofProvided && formFile instanceof File ? formFile : null;
    } else if (contentType === "application/json") {
      const body: unknown = await req.json();
      if (!isRecord(body)) {
        return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
      }

      gameId = typeof body.gameId === "string" ? body.gameId : null;
      questExp = Number(body.exp ?? 0);
      gameTitle = typeof body.title === "string" ? body.title : null;
      proofProvided = body.proofProvided === true || body.proofProvided === "true";
    } else {
      return NextResponse.json(
        { error: "Content-Type must be multipart/form-data or application/json" },
        { status: 415 },
      );
    }

    if (!gameId)
      return NextResponse.json({ error: "gameId required" }, { status: 400 });
    if (proofProvided && !file)
      return NextResponse.json({ error: "File required" }, { status: 400 });
    if (file && file.size > 5 * 1024 * 1024)
      return NextResponse.json({ error: "File too large" }, { status: 400 });
    if (file && !file.type.startsWith("image/"))
      return NextResponse.json({ error: "Invalid file type" }, { status: 400 });

    // Fetch total_exp and current_exp from "profiles" table
    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("total_exp, current_exp, credibility_points, level")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error("Failed to fetch EXP data:", profileError);

      return NextResponse.json(
        {
          success: false,
          error: "Failed to fetch EXP data",
          details: profileError.message,
        },
        { status: 500 },
      );
    }

    if (!profileData) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Update game status to "completed"
    const { data: updatedQuest, error: updateError } = await supabase
      .from("games")
      .update({ status: "completed", completed_at: new Date().toISOString() })
      .eq("id", gameId)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (updateError || !updatedQuest) {
      return NextResponse.json(
        { error: "Quest not found or not updatable" },
        { status: 404 },
      );
    }

    // Insert Proof of Completion into Bucket if Quest Completion update is a success
    let proofStoragePath: string | null = null;

    if (proofProvided && file) {
      const ext = extMap[file.type];

      if (!ext) throw new Error("Unsupported file type");

      const path = `${user.id}/${gameId}/${crypto.randomUUID()}.${ext}`;
      proofStoragePath = path;
      
      const { error: uploadError } = await supabase.storage
        .from("game_poc")
        .upload(path, file, { contentType: file.type, upsert: false });

      if (uploadError) {
        // Rollback the status change to avoid marking complete without proof
        await supabase
          .from("games")
          .update({ status: "in_progress", completed_at: null })
          .eq("id", gameId)
          .eq("user_id", user.id);

        console.error("Proof upload failed:", uploadError);
        return NextResponse.json(
          { error: "Failed to upload proof" },
          { status: 500 },
        );
      }

      // Persist proof metadata
      const { error: proofInsertError } = await supabase
        .from("game_proofs")
        .insert({
          game_id: gameId,
          user_id: user.id,
          storage_path: path,
          mime_type: file.type,
          size: file.size,
        });

      if (proofInsertError) {
        // Cleanup uploaded file
        await supabase.storage.from("game_poc").remove([path]);
        await supabase
          .from("games")
          .update({ status: "in_progress", completed_at: null })
          .eq("id", gameId)
          .eq("user_id", user.id);

        console.error("Proof metadata insert failed:", proofInsertError);
        return NextResponse.json(
          { error: "Failed to save proof" },
          { status: 500 },
        );
      }
    }

    /**
     * Formula for computing total EXP gain
     * - If the user provided proof, they will gain the full promised XP
     * - If the user did not provide any proof, they will gain half of the promised XP
     */
    const currentTotalExp = Number(profileData?.total_exp ?? 0);
    let currentExp = Number(profileData?.current_exp ?? 0);
    let level = Number(profileData?.level ?? 1);

    const earnedExp = proofProvided ? questExp : Math.floor(questExp / 2);

    const expResult = totalExpComputation({
      currentExp,
      currentTotalExp,
      earnedExp,
      level
    });

    const totalExp = expResult.totalExp;
    currentExp = expResult.currentExp;
    level = expResult.level;

    /**
     * Credibility Points computation
     */
    const currentCredibility = Number(profileData?.credibility_points ?? 0);
    const credibilityPoints = currentCredibility + (proofProvided ? 1 : 0);

    const { count: completedGameCount, error: countError } = await supabase
      .from("games")
      .select("id", { count: "exact", head: true })
      .eq("id", user.id)
      .eq("status", "completed");

    if (countError) {
      return NextResponse.json(
        { error: "Failed to calculate credibility score" },
        { status: 500 },
      );
    }

    const computedCredibilityPoints = computedCredPoints({
      completedQuestCount: completedGameCount ?? 0,
      credibilityPoints
    });

    /**
     * Insert XP Gained, and Credibility Points record into "profiles" table
     */
    const { error: xpError } = await supabase
      .from("profiles")
      .update({
        total_exp: totalExp,
        current_exp: currentExp,
        level,
        credibility_points: credibilityPoints
      })
      .eq("id", user.id);

    if (xpError) {
      await supabase
        .from("games")
        .update({
          status: "in_progress",
          completed_at: null,
        })
        .eq("id", gameId)
        .eq("user_id", user.id);

      console.error("Failed to update EXP:", xpError);

      return NextResponse.json(
        { error: "Failed to update EXP" },
        { status: 500 },
      );
    }

     /**
         * Insert to activity_feed table
         */
        const {error: activityInsertError} = await supabase
        .from("activity_feed")
        .insert({
          "user_id": user.id,
          "type": "game",
          "title": gameTitle,
          "exp": questExp,
          "exp_gained": earnedExp,
          "completion_proof": proofStoragePath,
          "completed_at": new Date().toISOString() 
        });
    
        if (activityInsertError) {
          return ApiResponseHelper.error("Failed to insert to activity feed", 500, "INSERT_ERROR");
        }
    

    return NextResponse.json(
      {
        success: true,
        earnedExp,
        totalExp,
        currentExp,
        level,
        computedCredibilityPoints,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("API Error: ", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to mark quest as completed",
      },
      { status: 500 },
    );
  }
}
