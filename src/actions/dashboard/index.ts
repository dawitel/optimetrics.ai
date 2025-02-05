"use server";

export const getUserClients = async () => {
  try {
    return 10;
  } catch (error) {
    console.log(error);
  }
};

export const getUserBalance = async () => {
  try {
    return 100;
  } catch (error) {
    console.log(error);
  }
};

enum plan {
  "PRO",
}

export const getUserPlanInfo = async () => {
  try {
    const plan = {
      plan: "PRO",
      credits: 100,
      domains: 2,
    };
    return plan;
  } catch (error) {
    console.log(error);
  }
};

export const getUserTotalProductPrices = async () => {
  try {
  } catch (error) {
    console.log(error);
  }
};

export const getUserTransactions = async () => {
  try {
  } catch (error) {
    console.log(error);
  }
};
