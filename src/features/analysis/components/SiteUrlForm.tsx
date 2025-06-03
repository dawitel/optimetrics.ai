"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  siteUrl: z
    .string()
    .min(1, "URL is required")
    .url("Please enter a valid URL")
    .refine(
      (url) => {
        try {
          const parsedUrl = new URL(url);
          return (
            parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:"
          );
        } catch {
          return false;
        }
      },
      { message: "URL must start with http:// or https://" },
    ),
  isOwner: z.boolean().refine((val) => val === true, {
    message: "You must confirm ownership or rights to scrape this site",
  }),
});

type FormValues = z.infer<typeof formSchema>;

interface SiteUrlFormProps {
  onSubmit: (url: string) => Promise<void>;
  disabled?: boolean;
  isSubmitting?: boolean;
}

export default function SiteUrlForm({
  onSubmit,
  disabled,
  isSubmitting,
}: SiteUrlFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      siteUrl: "",
      isOwner: false,
    },
  });

  const handleSubmit = async (data: FormValues) => {
    await onSubmit(data.siteUrl);
    form.reset();
  };

  return (
    <Card className="bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
          Add Your Site&apos;s Domain
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <FormField
              control={form.control}
              name="siteUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-gray-700 dark:text-gray-300">
                    Site URL
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com"
                      {...field}
                      className="bg-white dark:bg-gray-700 mt-1 border-gray-300 dark:border-gray-600"
                      disabled={disabled || isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="isOwner"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md p-2">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={disabled || isSubmitting}
                      className="h-5 w-5"
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-sm font-normal text-gray-700 dark:text-gray-300">
                      I own this site or have rights to scrape it
                    </FormLabel>
                    <FormMessage className="text-xs mt-1" />
                  </div>
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="w-full text-white dark:text-black mt-3"
              disabled={disabled || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Submitting...
                </>
              ) : (
                "Start Analysis"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
