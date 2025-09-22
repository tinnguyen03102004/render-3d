
export enum Resolution {
  Standard = 'Standard',
  TwoK = '2K',
  FourK = '4K',
}

export interface GenerateImageRequest {
  baseImage: string;
  styleImage: string;
  prompt: string;
  resolution: Resolution;
}

export interface GenerateImageResponse {
  imageUrl: string;
  jsonDescription: string;
}