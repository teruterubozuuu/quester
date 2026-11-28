
import { ApiResponseHelper } from "@/lib/api-response";
import { getSupabase } from "@/utils/supabase/server";
import { NextRequest } from "next/server";
import { randomUUID } from "node:crypto";

const extMap: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

async function handleCoverPhotoUpload(req: NextRequest) {
    try {
        const supabase = await getSupabase();

        // 1. Authorize user
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return ApiResponseHelper.unauthorized(
                "Authentication required"
            );
        }

        // 2. Parse FormData
        const formData = await req.formData();

        const coverPhoto = formData.get("coverPhoto");
        const rawCoverPosition = formData.get("coverPosition");

        // 3. Validate cover position
        if (
            typeof rawCoverPosition !== "string" ||
            rawCoverPosition.trim() === ""
        ) {
            return ApiResponseHelper.badRequest( "Cover position is required" );
        }

        const coverPosition = Number(rawCoverPosition);

        if (
            !Number.isInteger(coverPosition) ||
            coverPosition < 0 ||
            coverPosition > 100
        ) {
            return ApiResponseHelper.badRequest("Invalid cover position");
        }

        // 4. Validate uploaded file
        if (!(coverPhoto instanceof File)) {
            return ApiResponseHelper.badRequest("Cover photo is required");
        }

        if (coverPhoto.size === 0) {
            return ApiResponseHelper.badRequest("Cover photo cannot be empty");
        }

        const fileExtension = extMap[coverPhoto.type];

        if (!fileExtension) {
            return ApiResponseHelper.badRequest("Unsupported file type");
        }

        if (coverPhoto.size > MAX_FILE_SIZE) {
            return ApiResponseHelper.badRequest("File size must not exceed 10MB");
        }

        // 5. Get existing cover photo information
        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("cover_storage_path")
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) {
            console.error("Failed to retrieve profile:", profileError);

            return ApiResponseHelper.error(
                "Failed to retrieve profile",
                500,
                "PROFILE_ERROR"
            );
        }

        if (!profile) {
            return ApiResponseHelper.notFound("Profile not found");
        }

        // 6. Generate a unique storage path
        const path = `${user.id}/cover-${randomUUID()}.${fileExtension}`;

        // 7. Upload new cover photo
        const { data: uploadData, error: uploadError } = await supabase
            .storage
            .from("cover_photo")
            .upload(path, coverPhoto, {
                contentType: coverPhoto.type,
            });

        if (uploadError) {
            console.error("Supabase Storage upload error:", uploadError);

            return ApiResponseHelper.error(
                "Cover photo upload failed",
                500,
                "UPLOAD_FAILED"
            );
        }

        // 8. Get public URL
        const { data: urlData } = supabase
            .storage
            .from("cover_photo")
            .getPublicUrl(uploadData.path);

        const coverUrl = urlData.publicUrl;

        // 9. Update profiles table
        const { data: updatedProfile, error: updateError } = await supabase
            .from("profiles")
            .update({
                cover_url: coverUrl,
                cover_position: coverPosition,
                cover_storage_path: uploadData.path,
            })
            .eq("id", user.id)
            .select("id")
            .maybeSingle();

        // 10. Roll back new upload if database update fails
        if (updateError || !updatedProfile) {
            console.error(
                "Supabase profile update error:",
                updateError
            );

            const { error: rollbackError } = await supabase
                .storage
                .from("cover_photo")
                .remove([uploadData.path]);

            if (rollbackError) {
                console.error(
                    "Failed to remove newly uploaded image:",
                    rollbackError
                );
            }

            return ApiResponseHelper.error(
                updateError?.message ?? "Profile not found",
                updateError ? 500 : 404,
                updateError ? "UPDATE_ERROR" : "PROFILE_NOT_FOUND"
            );
        }

        // 11. Delete previous cover photo after successful update
        if (profile.cover_storage_path) {
            const { error: deleteError } = await supabase
                .storage
                .from("cover_photo")
                .remove([profile.cover_storage_path]);

            if (deleteError) {
                // The profile has already been updated.
                // Don't report the entire upload as failed.
                console.error(
                    "Failed to delete previous cover photo:",
                    deleteError
                );
            }
        }

        // 12. Return successful response
        return ApiResponseHelper.created(
            {
                coverUrl,
                coverPosition,
            },
            "Cover photo uploaded successfully"
        );

    } catch (error) {
        console.error("Failed to upload cover photo:", error);

        return ApiResponseHelper.error(
            "Failed to upload cover photo",
            500,
            "UPLOAD_ERROR"
        );
    }
}

export async function POST(req: NextRequest) {
    return handleCoverPhotoUpload(req);
}

export async function PATCH(req: NextRequest) {
    return handleCoverPhotoUpload(req);
}

export async function DELETE() {
    try {
        const supabase = await getSupabase();

        // 1. Authenticate user
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return ApiResponseHelper.unauthorized(
                "Authentication required"
            );
        }

        // 2. Retrieve existing cover photo
        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("cover_storage_path")
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) {
            console.error("Failed to retrieve profile:", profileError);

            return ApiResponseHelper.error(
                "Failed to retrieve profile",
                500,
                "PROFILE_ERROR"
            );
        }

        if (!profile) {
            return ApiResponseHelper.notFound("Profile not found");
        }

        // 3. Check if a cover photo exists
        if (!profile.cover_storage_path) {
            return ApiResponseHelper.notFound( "No cover photo to remove");
        }

        // 4. Reset cover photo information in profiles
        const { data: updatedProfile, error: updateError } = await supabase
            .from("profiles")
            .update({
                cover_url: null,
                cover_storage_path: null,
                cover_position: 50,
            })
            .eq("id", user.id)
            .select("id")
            .maybeSingle();

        if (updateError || !updatedProfile) {
            console.error(
                "Failed to update profile:",
                updateError
            );

            return ApiResponseHelper.error(
                updateError?.message ?? "Profile not found",
                updateError ? 500 : 404,
                updateError ? "UPDATE_ERROR" : "PROFILE_NOT_FOUND"
            );
        }

        // 5. Remove image from Supabase Storage
        const { error: deleteError } = await supabase
            .storage
            .from("cover_photo")
            .remove([profile.cover_storage_path]);

        if (deleteError) {
            // Profile is already updated.
            // Log the error for potential storage cleanup.
            console.error(
                "Failed to delete cover photo from storage:",
                deleteError
            );
        }

        // 6. Return successful response
        return ApiResponseHelper.created(
            null,
            "Cover photo removed successfully"
        );

    } catch (error) {
        console.error("Failed to remove cover photo:", error);

        return ApiResponseHelper.error(
            "Failed to remove cover photo",
            500,
            "DELETE_ERROR"
        );
    }
}