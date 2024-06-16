import { INDUSTRIES, MARKET_SHARE } from "../constants";

export type userData = {
  link: URL;
  businessDetails: {
    name: string;
    industry: INDUSTRIES;
  };
  marketShare: MARKET_SHARE;
  DAU: number;
};
