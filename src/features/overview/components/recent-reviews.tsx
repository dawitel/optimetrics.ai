import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ReviewAggregateData } from "types";

interface Props {
  reviews: ReviewAggregateData[] | null;
}

export function RecentReviews({ reviews }: Props) {
  const truncateReview = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + "...";
  };

  return (
    <Card className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
        <CardTitle>Reviews With Highest Engagement This Month</CardTitle>
        <CardDescription>
          This reviews ranked at the top in review sites.
        </CardDescription>
      </CardHeader>
      <CardContent className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
        {!reviews || reviews.length === 0 ? (
          <div className="flex items-center justify-center h-[306px]">
            <p className="text-center text-muted-foreground">
              There is no data currently
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {reviews.slice(0, 5).map((review, index) => (
              <div className="flex items-center mt-3" key={index}>
                <Avatar className="h-9 w-9">
                  <AvatarImage
                    src={review.imageUrl}
                    alt={`${review.reviewername}'s avatar`}
                  />
                  <AvatarFallback>
                    {review.reviewername
                      .split(" ")
                      .map((name: string) => name[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {review.reviewername}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {truncateReview(review.review, 100)}
                  </p>
                </div>
                <div className="ml-auto font-medium">
                  {review.rating.toFixed(1)} ⭐
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
