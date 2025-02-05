"use server";

import { client } from "@/lib/prisma";
import { onGetAllAccountDomains } from "../settings";

export const onCompleteUserRegistration = async (
  fullname: string,
  clerkId: string,
  type: string,
) => {
  try {
    const registered = await client.user.create({
      data: {
        fullname,
        clerkId,
        type,
        subscription: {
          create: {},
        },
      },
      select: {
        fullname: true,
        id: true,
        type: true,
      },
    });

    if (registered) {
      return { status: 200, user: registered };
    }
  } catch (error) {
    return { status: 400 };
  }
};

export const onLoginUser = async () => {
  try {
    const authenticated = {
      id: "user_123",
      fullname: "dawit elias",
      type: "user",
    };
    const domains = await onGetAllAccountDomains();
    return { status: 200, user: authenticated, domain: domains?.domains };
  } catch (error) {
    return { status: 400 };
  }
};
