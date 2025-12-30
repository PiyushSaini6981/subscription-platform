import Content from "../models/Content";
import { IContentPopulated } from "../types";

export const getAllContentForAdmin = async (): Promise<IContentPopulated[]> => {
  return (await Content.find()
    .populate("creator", "name email")
    .lean()) as IContentPopulated[];
};

export const getContentByCreator = async (
  creatorId: string
): Promise<IContentPopulated[]> => {
  return (await Content.find({ creator: creatorId })
    .populate("creator", "name email")
    .lean()) as IContentPopulated[];
};

export const getContentForSubscriber = async (
  creatorIds: string[]
): Promise<IContentPopulated[]> => {
  return (await Content.find({
    creator: { $in: creatorIds },
    isActive: true,
  })
    .populate("creator", "name email")
    .lean()) as IContentPopulated[];
};

export const getContentById = async (
  id: string
): Promise<IContentPopulated | null> => {
  return (await Content.findById(id)
    .populate("creator", "name email")
    .lean()) as IContentPopulated | null;
};

export const createContent = async (
  title: string,
  creatorId: string,
  description?: string,
  type: "video" | "article" | "course" | "other" = "other",
  url?: string
): Promise<IContentPopulated> => {
  const content = new Content({
    title,
    description,
    creator: creatorId,
    type,
    url,
  });
  await content.save();
  return (await Content.findById(content._id)
    .populate("creator", "name email")
    .lean()) as IContentPopulated;
};

export const updateContent = async (
  id: string,
  updates: {
    title?: string;
    description?: string;
    type?: "video" | "article" | "course" | "other";
    url?: string;
    isActive?: boolean;
  }
): Promise<IContentPopulated | null> => {
  const content = await Content.findByIdAndUpdate(id, updates, { new: true });
  if (!content) return null;
  return (await Content.findById(content._id)
    .populate("creator", "name email")
    .lean()) as IContentPopulated;
};

export const deleteContent = async (id: string): Promise<boolean> => {
  const result = await Content.findByIdAndDelete(id);
  return !!result;
};

export const checkContentOwnership = async (
  contentId: string,
  userId: string
): Promise<boolean> => {
  const content = await Content.findById(contentId);
  if (!content) return false;
  return content.creator.toString() === userId;
};
