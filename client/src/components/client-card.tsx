import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Phone, Trash2 } from "lucide-react";
import { type Client } from "@shared/schema";

interface ClientCardProps {
  client: Client;
  onDelete?: (id: string) => void;
}

export function ClientCard({ client, onDelete }: ClientCardProps) {
  const initials = client.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Link href={`/cliente/${client.id}`}>
      <Card className="hover-elevate group cursor-pointer h-full" data-testid={`card-client-${client.id}`}>
        <CardContent className="p-4 flex flex-col items-center text-center gap-3">
          <div className="relative">
            <Avatar className="h-16 w-16 border-2 border-primary/20">
              <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
                {initials}
              </AvatarFallback>
            </Avatar>
            {onDelete && (
              <Button
                size="icon"
                variant="ghost"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onDelete(client.id);
                }}
                className="absolute -top-2 -right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity bg-background text-destructive hover:bg-destructive hover:text-destructive-foreground rounded-full shadow-sm"
                data-testid={`button-delete-client-${client.id}`}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            )}
          </div>
          <div className="flex-1 min-w-0 w-full">
            <h3 className="font-semibold text-foreground truncate text-sm">{client.name}</h3>
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mt-1">
              <Phone className="h-3 w-3" />
              <span className="truncate">{client.whatsapp}</span>
            </div>
            {client.age && (
              <span className="text-xs text-muted-foreground">{client.age} años</span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
