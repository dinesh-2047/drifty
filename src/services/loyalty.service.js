import { User, LoyaltyTransaction, StoreCreditTransaction, Referral, Notification } from "@/models";

export async function adjustLoyaltyPoints({
  userId,
  points,
  type,
  description,
  orderId = null,
  session = null,
}) {
  if (!userId || !points) return null;
  const opts = session ? { new: true, session } : { new: true };

  const user = await User.findByIdAndUpdate(
    userId,
    { $inc: { loyaltyPoints: points } },
    opts
  );
  if (!user) return null;

  // Prevent negative balance
  if (user.loyaltyPoints < 0) {
    user.loyaltyPoints = 0;
    await user.save(session ? { session } : {});
  }

  const txDocs = await LoyaltyTransaction.create(
    [
      {
        userId,
        points,
        type,
        description,
        orderId,
        balanceAfter: user.loyaltyPoints,
        expiresAt:
          points > 0
            ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
            : null,
      },
    ],
    session ? { session } : {}
  );

  return { user, transaction: txDocs[0] };
}

export async function adjustStoreCredit({
  userId,
  amountPaise,
  type,
  description,
  orderId = null,
  session = null,
}) {
  if (!userId || !amountPaise) return null;
  const opts = session ? { new: true, session } : { new: true };

  const user = await User.findByIdAndUpdate(
    userId,
    { $inc: { storeCreditPaise: amountPaise } },
    opts
  );
  if (!user) return null;

  if (user.storeCreditPaise < 0) {
    user.storeCreditPaise = 0;
    await user.save(session ? { session } : {});
  }

  const txDocs = await StoreCreditTransaction.create(
    [
      {
        userId,
        amountPaise,
        type,
        description,
        orderId,
        balanceAfterPaise: user.storeCreditPaise,
      },
    ],
    session ? { session } : {}
  );

  return { user, transaction: txDocs[0] };
}

export async function rewardReferralIfEligible(referredUserId) {
  const ref = await Referral.findOne({
    referredUserId,
    status: "pending",
  });
  if (!ref) return null;

  ref.status = "rewarded";
  ref.rewardedAt = new Date();
  await ref.save();

  await adjustLoyaltyPoints({
    userId: ref.referrerId,
    points: ref.rewardPoints,
    type: "referral_bonus",
    description: `Referral reward earned via code ${ref.codeUsed}`,
  });

  await Notification.create({
    userId: ref.referrerId,
    type: "reward",
    title: `+${ref.rewardPoints} Drifty Points Earned!`,
    message: "Your friend completed their first Drifty order.",
    link: "/account/rewards",
  });

  return ref;
}

