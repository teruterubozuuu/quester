import { ApiResponseHelper } from "@/lib/api-response";
import { getSupabase } from "@/utils/supabase/server";
import { NextRequest } from "next/server";

export async function PATCH(req:NextRequest){
    try{
        const supabase = await getSupabase();

        // Authorize user
        const {data: {user}} = await supabase.auth.getUser();

        if(!user){
            return ApiResponseHelper.unauthorized("Authentication required");
        }

        const {cover_position} = await req.json();
        const {data: profileData, error: profileError} = await supabase
        .from("profiles")
        .update({cover_position: cover_position})
        .eq("id", user.id);

        if (profileError){
            return ApiResponseHelper.error("Failed to update cover position", 500, "UPDATE_FAILED");
        }

        return ApiResponseHelper.success(profileData, "Successfully updated cover position");
    } catch(error){
        console.error("Failed to update cover position: ", error);
        ApiResponseHelper.error("Failed to update cover position", 500, "UPDATE_FAILED")
    }
}