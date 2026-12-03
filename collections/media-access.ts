import type { Access, Where } from "payload";
import { isSalesManager, isSalesStaff } from "./access";
import { isStaff } from "./Users";

// Legacy intake actions used these labels before attachments had separate storage.
export const intakeMediaLabels = {
  quote: "Quote attachment",
  dealer: "Dealer application attachment",
  studio: "Custom Studio reference",
} as const;

const publicMedia: Where = {
  and: Object.values(intakeMediaLabels).map((label) => ({ alt: { not_like: `${label}%` } })),
};

export const readMedia: Access = async ({ req }) => {
  const { payload, user } = req;
  // Returning a constraint also makes Payload require a matching Media row
  // for the original file and every generated size.
  if (isSalesManager({ req })) return { id: { exists: true } };
  if (!user || !isSalesStaff({ req })) return publicMedia;

  const { docs } = await payload.find({
    collection: "quotes",
    req,
    overrideAccess: false,
    where: { attachments: { exists: true } },
    depth: 0,
    pagination: false,
    select: { attachments: true },
  });
  const assignedAttachmentIds = new Set(
    docs.flatMap(({ attachments }) =>
      (attachments ?? []).map((attachment) =>
        typeof attachment === "number" ? attachment : attachment.id,
      ),
    ),
  );

  return {
    or: [
      publicMedia,
      {
        and: [
          { alt: { not_like: `${intakeMediaLabels.quote}%` } },
          {
            or: [
              { alt: { contains: intakeMediaLabels.dealer } },
              { alt: { contains: intakeMediaLabels.studio } },
            ],
          },
        ],
      },
      ...(assignedAttachmentIds.size ? [{ id: { in: [...assignedAttachmentIds] } }] : []),
    ],
  };
};

export const updatePublicMedia: Access = ({ req }) => (isStaff({ req }) ? publicMedia : false);
