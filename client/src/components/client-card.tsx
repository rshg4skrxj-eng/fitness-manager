import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Phone, ChevronRight, Trash2 } from "lucide-react";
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
    <Card className="hover-elevate group" data-testid={`card-client-${client.id}`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-12 w-12 border-2 border-primary/20">
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground truncate">{client.name}</h3>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Phone className="h-3.5 w-3.5" />
              <span>{client.whatsapp}</span>
            </div>
            {client.age && (
              <span className="text-xs text-muted-foreground">{client.age} años</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {onDelete && (
              <Button
                size="icon"
                variant="ghost"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onDelete(client.id);
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                data-testid={`button-delete-client-${client.id}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
            <Link href={`/cliente/${client.id}`}>
              <Button size="icon" variant="ghost" data-testid={`button-view-client-${client.id}`}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
