"use server";

export const onIntegrateDomain = async (domain: string, icon: string) => {
  // Mock user data
  const user = { id: "user_123" };
  if (!user) return;

  try {
    // Mock user subscription details
    const subscription = {
      _count: { domains: 2 }, // Example: User has already added 2 domains
      subscription: { plan: "PRO" }, // User's current plan
    };

    // Mock domain check: Assume "example.com" is already added
    const domainExists = domain === "example.com";

    if (!domainExists) {
      if (
        (subscription.subscription.plan === "STANDARD" &&
          subscription._count.domains < 1) ||
        (subscription.subscription.plan === "PRO" &&
          subscription._count.domains < 5) ||
        (subscription.subscription.plan === "ULTIMATE" &&
          subscription._count.domains < 10)
      ) {
        // Simulate adding a new domain
        const newDomain = {
          name: domain,
          icon,
          chatBot: {
            welcomeMessage: "Hey there, have a question? Text us here",
          },
        };

        return {
          status: 200,
          message: "Domain successfully added",
          data: newDomain,
        };
      }

      return {
        status: 400,
        message:
          "You've reached the maximum number of domains, upgrade your plan",
      };
    }

    return {
      status: 400,
      message: "Domain already exists",
    };
  } catch (error) {
    console.log(error);
    return {
      status: 500,
      message: "An error occurred while adding the domain",
    };
  }
};

export const onGetSubscriptionPlan = async () => {
  try {
    // Mock user data
    const user = { id: "user_123" };
    if (!user) return;

    // Mock subscription data
    const mockPlan = {
      subscription: {
        plan: "premium",
      },
    };

    return mockPlan.subscription?.plan;
  } catch (error) {
    console.log(error);
  }
};

export const onGetAllAccountDomains = async () => {
  return {
    id: "user_123",
    domains: [
      {
        id: "domain_1",
        name: "example.com",
        icon: "https://example.com/favicon.ico",
        customer: {
          chatRoom: {
            id: "chatroom_1",
            live: true,
          },
        },
      },
      {
        id: "domain_2",
        name: "testsite.net",
        icon: "https://testsite.net/favicon.ico",
        customer: {
          chatRoom: {
            id: "chatroom_2",
            live: false,
          },
        },
      },
    ],
  };
};

export const onUpdatePassword = async (password: string) => {
  const user = { id: "user_123" };
  if (!user) return null;

  try {
    const mockUpdate = { id: user.id, password };
    return { status: 200, message: "Password updated", data: mockUpdate };
  } catch (error) {
    console.error("Error updating password:", error);
  }
};

export const onGetCurrentDomainInfo = async (domain: string) => {
  // Mock user data
  const user = { id: "user_123" };
  if (!user) return;

  try {
    // Mock database response
    const mockUserDomain = {
      subscription: {
        plan: "premium",
      },
      domains: [
        {
          id: "domain123",
          name: domain,
          icon: "https://example.com/icon.png",
          userId: user.id,
          products: [
            {
              id: "product1",
              name: "Product A",
              price: 29.99,
              image: "https://example.com/product-a.png",
              createdAt: new Date(),
              domainId: "domain123",
            },
            {
              id: "product2",
              name: "Product B",
              price: 49.99,
              image: "https://example.com/product-b.png",
              createdAt: new Date(),
              domainId: "domain123",
            },
          ],
          chatBot: {
            id: "chatbot123",
            welcomeMessage: "Welcome to our site! How can I help?",
            icon: "https://example.com/chatbot-icon.png",
          },
        },
      ],
    };

    return mockUserDomain;
  } catch (error) {
    console.log(error);
  }
};

export const onUpdateDomain = async (id: string, name: string) => {
  console.log(`Updating domain: ${id} with new name: ${name}`);
  try {
    const domainExists = false;
    if (!domainExists) {
      const domain = { id, name };
      if (domain) {
        return { status: 200, message: "Domain updated" };
      }
      return { status: 400, message: "Oops something went wrong!" };
    }
    return { status: 400, message: "Domain with this name already exists" };
  } catch (error) {
    console.error("Error updating domain:", error);
  }
};

export const onChatBotImageUpdate = async (id: string, icon: string) => {
  // Mock user data
  const user = { id: "user_123" };
  if (!user) return;

  try {
    // Mock domain update
    const mockDomainUpdate = {
      id,
      chatBot: {
        icon,
      },
    };

    return {
      status: 200,
      message: "Domain updated",
      data: mockDomainUpdate,
    };
  } catch (error) {
    console.log(error);
    return {
      status: 400,
      message: "Oops something went wrong!",
    };
  }
};

export const onUpdateWelcomeMessage = async (
  message: string,
  domainId: string,
) => {
  try {
    // Mock domain update
    const mockUpdate = {
      id: domainId,
      chatBot: {
        welcomeMessage: message,
      },
    };

    return {
      status: 200,
      message: "Welcome message updated",
      data: mockUpdate,
    };
  } catch (error) {
    console.log(error);
  }
};

export const onDeleteUserDomain = async (id: string) => {
  // Mock user data
  const user = { id: "mockUserId" };
  if (!user) return;

  try {
    const deletedDomain = { id, name: "Mock Domain" };
    return {
      status: 200,
      message: `${deletedDomain.name} was deleted successfully`,
    };
  } catch (error) {
    console.log(error);
  }
};

export const onCreateHelpDeskQuestion = async (
  id: string,
  question: string,
  answer: string,
) => {
  try {
    const mockHelpDesk = {
      id,
      helpdesk: [{ id: "q1", question, answer }],
    };

    return {
      status: 200,
      message: "New help desk question added",
      questions: mockHelpDesk.helpdesk,
    };
  } catch (error) {
    console.log(error);
  }
};

export const onGetAllHelpDeskQuestions = async (id: string) => {
  try {
    const mockQuestions = [
      { id: "q1", question: "Mock question?", answer: "Mock answer" },
    ];
    return {
      status: 200,
      message: "Help desk questions retrieved",
      questions: mockQuestions,
    };
  } catch (error) {
    console.log(error);
  }
};

export const onCreateFilterQuestions = async (id: string, question: string) => {
  try {
    const mockFilterQuestions = [{ id: "f1", question }];
    return {
      status: 200,
      message: "Filter question added",
      questions: mockFilterQuestions,
    };
  } catch (error) {
    console.log(error);
  }
};

export const onGetAllFilterQuestions = async (id: string) => {
  try {
    const mockFilterQuestions = [
      { id: "f1", question: "Mock filter question?" },
    ];
    return {
      status: 200,
      message: "Filter questions retrieved",
      questions: mockFilterQuestions,
    };
  } catch (error) {
    console.log(error);
  }
};

export const onGetPaymentConnected = async () => {
  try {
    const mockUser = { stripeId: "mockStripeId" };
    return mockUser.stripeId;
  } catch (error) {
    console.log(error);
  }
};

export const onCreateNewDomainProduct = async (
  id: string,
  name: string,
  image: string,
  price: string,
) => {
  try {
    const mockProduct = { id, name, image, price: parseInt(price) };
    return {
      status: 200,
      message: "Product successfully created",
      data: mockProduct,
    };
  } catch (error) {
    console.log(error);
  }
};
