type generateIdProps = {
  caller: {
    name: string;
    idLength: number;
  };
};

export const generateId = ({ caller }: generateIdProps) => {
  const uniqueId = 12;
  // TODO: generate psuedo-random number based on the @params caller
  //   TODO: implement a method to store the generated IDs in a day and recycle them after a day.

  return uniqueId;
};
