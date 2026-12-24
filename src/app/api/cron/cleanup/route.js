import connectDB from "@/lib/db";
import { releaseExpiredReservations } from "@/services/inventory.service";
import { Drop, NewsletterSubscriber } from "@/models";
import { requireCronSecret } from "@/lib/auth-guard";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { sendEmail } from "@/services/email.service";
import { emailTemplates } from "@/emails/templates";

export async function POST(request) {
  try {
    requireCronSecret(request);
    await connectDB();

    // 1. Reliably release expired checkout reservations
    const released = await releaseExpiredReservations(200);

    // 2. Flip scheduled drops whose releaseAt has arrived to live & notify subscribers
    const now = new Date();
    const dueDrops = await Drop.find({
      status: "scheduled",
      releaseAt: { $lte: now },
    });

    let dropsActivated = 0;
    for (const drop of dueDrops) {
      drop.status = "live";
      for (const sub of drop.subscribers || []) {
        if (!sub.notifiedAt && sub.email) {
          const tpl = emailTemplates.dropAnnouncement({
            dropName: drop.name,
            dropSlug: drop.slug,
            subtitle: drop.subtitle,
          });
          await sendEmail({ to: sub.email, subject: tpl.subject, html: tpl.html });
          sub.notifiedAt = new Date();
        }
      }
      await drop.save();
      dropsActivated += 1;
    }

    return apiSuccess({
      reservationsReleased: released.released,
      reservationsChecked: released.checked,
      dropsActivated,
      timestamp: now.toISOString(),
    });
  } catch (err) {
    return handleApiError(err, "POST /api/cron/cleanup");
  }
}

export async function GET(request) {
  return POST(request);
}

