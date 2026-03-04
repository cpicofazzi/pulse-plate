"use server";

import { revalidatePath } from "next/cache";

export async function hypePost(feedId: string, userId: string, isHyping: boolean) {
    try {
        /*
        // In a real implementation we would insert/delete a row in a 'Hypes' junction table
        // or increment a counter depending on schema design.
    
        if (isHyping) {
          await prisma.hype.create({
            data: {
              feedId: feedId,
              userId: userId
            }
          });
        } else {
          await prisma.hype.deleteMany({
            where: {
              feedId: feedId,
              userId: userId
            }
          });
        }
    
        revalidatePath("/dashboard");
        revalidatePath("/community");
        */

        console.log(`Mock ${isHyping ? "Added" : "Removed"} hype for post ${feedId} by user ${userId}`);
        return { success: true };
    } catch (error) {
        console.error("[hypePost Error]:", error);
        return { success: false, error: "Failed to hype post." };
    }
}

export async function shareMilestone(userId: string, type: "STREAK" | "GOAL_MET" | "BANKED_CALORIES", content: string) {
    try {
        /*
        await prisma.feedItem.create({
           data: {
               userId,
               type,
               content,
               timestamp: new Date()
           }
        });
        */
        console.log(`Mock shared milestone for user ${userId}:`, content);
        return { success: true };
    } catch (error) {
        console.error("[shareMilestone Error]:", error);
        return { success: false, error: "Failed to share milestone." };
    }
}
