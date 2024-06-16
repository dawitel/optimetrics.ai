"use server";

import { generateId } from "@/lib/generateId";
type webScrapperServiceProps = {
  url: URL;
};
const caller = {
  name: "webScrapperService",
  idLength: 15,
};

/**
 * @description scrape the website with the given url and parse the contents and group them 
 *              to sections push it to S3 and to SQS its ID
 * @param param0
 * @requires jsonParserService
 * @returns null
 */
export const webScrapperService = ({ url }: webScrapperServiceProps) => {
  // TODO: use puppetter or other libraries to scrape the website
  // TODO: create image, ad-copy, and videos subfolders on S3
  // TODO: @injectable use the json-parser service to parse the scraped contents
  // TODO: use the response of the json-parser service to group the contents and
  // TODO: push them to S3
  // TODO: generate unique ID for the current user and push it to SQS
  const uniqueId = generateId({ caller });
  // const SQS = new SQS();
  // SQS.push(uniqueId);
};
