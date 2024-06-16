import { NextRequest, NextResponse } from "next/server";
import { ZodTypeAny, z } from "zod";
/**
 * give the service the flexiblity to dictate the type of the format form a preset types
 * @param schema
 * @returns schema.type
 */

// @docs: determine the type of the schema passed from the services
// TODO: create a dynamic type for the schema
// TODO: implement rate limiting and CORS for only specific services

const determineSchemaType = (schema: any) => {
  if (!schema.hasOwnProperty("type")) {
    if (Array.isArray(schema)) return "array";
    else return typeof schema;
  }

  return schema.type;
};

// TODO: create a dynamic type for the schema and enforce a typesafe choice of types
const jsonSchemaToZod = (schema: any): ZodTypeAny => {
  const type = determineSchemaType(schema);

  switch (type) {
    case "string":
      return z.string().nullable();
    case "number":
      return z.number().nullable();
    case "boolean":
      return z.boolean().nullable();
    // recursively call the jsonSchemaToZod function to extract every premitive from the array if any
    case "array":
      return z.array(jsonSchemaToZod(schema.items)).nullable();
    case "object":
      // create an object from a record os string and zodTypeAny
      const shape: Record<string, ZodTypeAny> = {};
      for (const key in schema) {
        if (key !== "type") {
          shape[key] = jsonSchemaToZod(schema[key]);
        }
      }
      return z.object(shape);

    default:
      throw new Error(`Unsupported data type: ${type}`);
  }
};

/**
 * accept POST requests from other services and parse the data in to JSON using the provided format
 * @param req: NextRequest
 * @returns NextResponse
 */
export const POST = async (req: NextRequest) => {
  // extract the body as a json object from the incoming POST request
  const body = await req.json();

  // @docs: property is stripped if not declared in schema
  const genericSchema = z.object({
    data: z.string(), // data to parsed
    format: z.object({}).passthrough(), // expected format after the data is parsed
  });
  const { data, format } = genericSchema.parse(body);
  const dynamicSchema = jsonSchemaToZod(format);

  // @docs: retry mechanism
  type PromiseExecutor<T> = (
    resolve: (value: T) => void,
    reject: (reason?: any) => void
  ) => void;

  class RetryablePromise<T> extends Promise<T> {
    static async retry<T>(
      numberOfRetries: number,
      executor: PromiseExecutor<T>
    ): Promise<T> {
      return new RetryablePromise(executor).catch((error) => {
        console.error(`RETRYING DUE TO ERROR🔴:  ${error}`);
        return numberOfRetries > 0
          ? RetryablePromise.retry(numberOfRetries - 1, executor)
          : RetryablePromise.reject();
      });
    }
  }

  const validationResult = await RetryablePromise.retry<object>(
    3,
    async (resolve, reject) => {
      try {
        const content = `DATA: \n"${data}"\n\n-----------\nExpected JSON format: ${JSON.stringify(
          format,
          null,
          2
        )}\n\n-----------\nValid JSON output in expected fromat:`;

        // TODO: sending the data to the AI model using the openai SDK
        // const res = await openai.chat.completions.create({
        //      model: "gpt-4o",
        //      messages: [
        //          {
        //              role: "assistant",
        //              contnet: PROMPT
        //          },
        //          {
        //              role: "user",
        //              constent: EXAMPLE_PROMPT
        //          },
        //          {
        //              role: "user",
        //              constent: EXAMPLE_ANSWER
        //          },
        //          {
        //              role: "user",
        //              constent: content
        //          },
        // ]
        //
        //
        // })

        const res = {
          choices: [
            {
              message: {
                content:
                  "some random response from the AI as a JSON object as text",
              },
            },
          ],
        }; //mock response
        const text = res.choices[0].message.content;

        // validate the json data and resolve it
        const validationResult = dynamicSchema.parse(JSON.parse(text || ""));
        return resolve(validationResult);
      } catch (error) {
        reject(error);
      }
    }
  );
  //   send the validated json format to the service
  return NextResponse.json(validationResult, { status: 200 });
};
