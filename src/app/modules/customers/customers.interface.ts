export type TCustomerName = {
  firstName: string;
  lastName: string;
};

export type TCustomerAddress = {
  street: string;
  city: string;
  state?: string;
  postalCode?: string;
  country: string;
};

export type TCustomerSkill = {
  name: string;
  level: string;
  isLearning: boolean;
};

export type TCustomerEducation = {
  degree: string;
  major: string;
  institute: string;
  year: number;
};

export type TCustomer = {
  name: TCustomerName;
  email: string;
  phone: string;
  gender: string;
  age: number;
  birthday: string;
  address: TCustomerAddress;
  company?: string | null;
  favoutiteColor: string;
  friends: string[];
  occupation: string;
  skills: TCustomerSkill[];
  education: TCustomerEducation[];
  languages: string[];
  interests: string[];
  ipAddress: string;
  salary: number;
};
