export type TAnythingWithImageToCloudinary = {
  name: string;
  image: string;
  description: string;
  category: 'surgical' | 'non-surgical' | 'diagnostic';
  status: 'active' | 'inactive';
  cloudinaryPublicId: string;
};

export type TImageSize = {
  size: number;
  width: number;
  height: number;
};
