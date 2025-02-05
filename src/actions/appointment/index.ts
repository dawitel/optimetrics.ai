"use server";

export const onDomainCustomerResponses = async (customerId: string) => {
  try {
  } catch (error) {
    console.log(error);
  }
};

export const onGetAllDomainBookings = async (domainId: string) => {
  try {
  } catch (error) {
    console.log(error);
  }
};

export const onBookNewAppointment = async (
  domainId: string,
  customerId: string,
  slot: string,
  date: string,
  email: string,
) => {
  try {
  } catch (error) {
    console.log(error);
  }
};

export const saveAnswers = async (
  questions: [question: string],
  customerId: string,
) => {
  try {
  } catch (error) {
    console.log(error);
  }
};

export const onGetAllBookingsForCurrentUser = async (clerkId: string) => {
  try {
  } catch (error) {
    console.log(error);
  }
};

export const getUserAppointments = async () => {
  try {
    return 100;
  } catch (error) {
    console.log(error);
  }
};
