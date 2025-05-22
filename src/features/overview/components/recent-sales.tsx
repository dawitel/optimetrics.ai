import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export function RecentSales() {
  return (
    <Card className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <CardHeader>
        <CardTitle>Reviews With Highest Engagement This Month</CardTitle>
        <CardDescription>
          This reviews ranked at the top in review sites.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-8">
          <div className="flex items-center">
            <Avatar className="h-9 w-9">
              <AvatarImage
                src="https://api.slingacademy.com/public/sample-users/1.png"
                alt="Avatar"
              />
              <AvatarFallback>OM</AvatarFallback>
            </Avatar>
            <div className="ml-4 space-y-1">
              <p className="text-sm font-medium leading-none">Olivia Martin</p>
              <p className="text-sm text-muted-foreground">
                This platform is awesome
              </p>
            </div>
            <div className="ml-auto font-medium">4.4 ⭐</div>
          </div>
          <div className="flex items-center">
            <Avatar className="flex h-9 w-9 items-center justify-center space-y-0 border">
              <AvatarImage
                src="https://api.slingacademy.com/public/sample-users/2.png"
                alt="Avatar"
              />
              <AvatarFallback>JL</AvatarFallback>
            </Avatar>
            <div className="ml-4 space-y-1">
              <p className="text-sm font-medium leading-none">Olivia Martin</p>
              <p className="text-sm text-muted-foreground">
                This platform is awesome
              </p>
            </div>
            <div className="ml-auto font-medium">4.4 ⭐</div>
          </div>
          <div className="flex items-center">
            <Avatar className="h-9 w-9">
              <AvatarImage
                src="https://api.slingacademy.com/public/sample-users/3.png"
                alt="Avatar"
              />
              <AvatarFallback>IN</AvatarFallback>
            </Avatar>
            <div className="ml-4 space-y-1">
              <p className="text-sm font-medium leading-none">Olivia Martin</p>
              <p className="text-sm text-muted-foreground">
                This platform is awesome
              </p>
            </div>
            <div className="ml-auto font-medium">4.4 ⭐</div>
          </div>
          <div className="flex items-center">
            <Avatar className="h-9 w-9">
              <AvatarImage
                src="https://api.slingacademy.com/public/sample-users/4.png"
                alt="Avatar"
              />
              <AvatarFallback>WK</AvatarFallback>
            </Avatar>
            <div className="ml-4 space-y-1">
              <p className="text-sm font-medium leading-none">Olivia Martin</p>
              <p className="text-sm text-muted-foreground">
                This platform is awesome
              </p>
            </div>
            <div className="ml-auto font-medium">4.4 ⭐</div>
          </div>
          <div className="flex items-center">
            <Avatar className="h-9 w-9">
              <AvatarImage
                src="https://api.slingacademy.com/public/sample-users/5.png"
                alt="Avatar"
              />
              <AvatarFallback>SD</AvatarFallback>
            </Avatar>
            <div className="ml-4 space-y-1">
              <p className="text-sm font-medium leading-none">Olivia Martin</p>
              <p className="text-sm text-muted-foreground">
                This platform is awesome
              </p>
            </div>
            <div className="ml-auto font-medium">4.4 ⭐</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
