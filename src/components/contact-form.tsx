"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { User, Mail, MessageSquare, Send, PartyPopper } from "lucide-react";
import { useState } from "react";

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
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  name: z.string().min(1, { message: "O nome é obrigatório." }),
  email: z
    .string()
    .min(1, { message: "O email é obrigatório." })
    .email({ message: "Por favor, insira um email válido." }),
  message: z
    .string()
    .min(1, { message: "A mensagem é obrigatória." })
    .min(10, { message: "A mensagem deve ter pelo menos 10 caracteres." }),
});

export function ContactForm() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const BOT_TOKEN = "8370781556:AAHlHRhMTGhd8zXasLnGSxVrINChDw-FEgM";
    const CHAT_ID = "6166271972";

    const text = `📩 *Novo formulário recebido*\n\n👤 *Nome:* ${values.name}\n📧 *Email:* ${values.email}\n📝 *Mensagem:* ${values.message}`;

    try {
      const response = await fetch(
        `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            chat_id: CHAT_ID,
            text: text,
            parse_mode: "Markdown",
          }),
        }
      );

      if (response.ok) {
        setIsSubmitted(true);
      } else {
        const errorData = await response.json();
        console.error("Falha no envio para o Telegram:", errorData);
        toast({
          variant: "destructive",
          title: "Uh oh! Algo deu errado.",
          description: "Não foi possível enviar sua mensagem. Tente novamente mais tarde.",
        });
      }
    } catch (error) {
      console.error("Ocorreu um erro:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Algo deu errado.",
        description: "Ocorreu um erro de rede. Verifique sua conexão.",
      });
    }
  }

  if (isSubmitted) {
    return (
      <Card className="w-full max-w-lg shadow-2xl animate-in fade-in-50 zoom-in-95">
        <CardHeader className="items-center text-center">
            <PartyPopper className="h-12 w-12 text-primary" />
            <CardTitle className="text-3xl font-headline">Obrigado!</CardTitle>
            <CardDescription>Sua mensagem foi enviada com sucesso.</CardDescription>
        </CardHeader>
        <CardContent>
            <Alert className="bg-accent/50 border-accent">
                <Send className="h-4 w-4" />
                <AlertTitle>Recebemos sua mensagem</AlertTitle>
                <AlertDescription>
                Entraremos em contato em breve através do email fornecido.
                </AlertDescription>
            </Alert>
        </CardContent>
        <CardFooter>
            <Button onClick={() => {
                setIsSubmitted(false);
                form.reset();
            }} variant="outline" className="w-full">Enviar outra mensagem</Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg shadow-lg">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-headline">Formulário de Contato</CardTitle>
        <CardDescription>
          Preencha os campos abaixo para nos enviar uma mensagem.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>Nome</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Seu nome completo" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>Email</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="seu.email@exemplo.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    <span>Mensagem</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Escreva sua mensagem aqui..."
                      className="min-h-[120px] resize-y"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full font-bold" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Enviando...' : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Enviar Mensagem
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
