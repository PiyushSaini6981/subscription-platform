import User from "../models/User";
import { IUser } from "../types";
import { IUserResponse } from "../types";

export const findUserByEmail = async (email: string): Promise<IUser | null> => {
  return await User.findOne({ email });
};

export const findUserById = async (id: string): Promise<IUser | null> => {
  return (await User.findById(id).select("-password")) as IUser | null;
};

export const createUser = async (
  name: string,
  age: number,
  email: string,
  password: string,
  role: "admin" | "creator" | "subscriber" = "subscriber"
): Promise<IUser> => {
  const user = new User({
    name,
    age,
    email,
    password,
    role,
  });
  return await user.save();
};

export const getAllUsers = async (): Promise<IUser[]> => {
  return await User.find().select("-password");
};

export const getAllCreators = async (): Promise<IUser[]> => {
  return await User.find({ role: "creator" }).select("-password");
};

export const userToResponse = (user: IUser): IUserResponse => {
  return {
    id: user._id.toString(),
    name: user.name,
    age: user.age,
    email: user.email,
    role: user.role,
  };
};
