import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export default function ChatWidget() {
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="icon" className="rounded-full h-14 w-14 shadow-lg">
              <MessageSquare size={24} />
              <span className="sr-only">Open Chat</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">
            Chat with us
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
