export interface AboutInfoField {
  id: string;
  label: string;
  value: string;
}

export interface AboutProfilePhoto {
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
}

export interface AboutProfile {
  id: 'owner-profile';
  name: string;
  subtitle: string;
  intro: string;
  biography: string;
  photo?: AboutProfilePhoto;
  infoFields: AboutInfoField[];
  updatedAt: string;
}
