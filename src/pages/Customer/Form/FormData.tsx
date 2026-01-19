import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { PatternFormat, type NumberFormatValues } from "react-number-format";
import type { Customer } from "@/http/types/Customer/Customer";
import { saveCustomer } from "@/http/customers/saveCustomer";
import { onlyDigits } from "@/lib/utils";

const schema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Nome obrigatório"),
  cpf: z
    .string()
    .optional()
    .refine(
      (v) => {
        if (!v || v === "") return true;
        const digits = onlyDigits(v);
        return digits.length === 11;
      },
      { message: "CPF inválido" },
    ),
  birthday: z.string().optional(),
  phone: z
    .string()
    .min(1, "Telefone obrigatório")
    .refine(
      (v) => {
        const digits = onlyDigits(v);
        return digits.length === 10 || digits.length === 11;
      },
      { message: "Telefone inválido" },
    ),
  street: z.string().optional(),
  number: z.string().optional(),
  neighborhood: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

type FormDataProps = {
  open: boolean;
  onClose: () => void;
  customer?: Customer | null;
};

export function FormData({ open, onClose, customer }: FormDataProps) {
  const [loadingCep, setLoadingCep] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      name: "",
      cpf: "",
      birthday: "",
      phone: "",
      street: "",
      number: "",
      neighborhood: "",
      city: "",
      state: "",
      zipCode: "",
    },
  });

  const handleCepChange = async (cep: string) => {
    const digits = onlyDigits(cep);

    if (digits.length === 8) {
      setLoadingCep(true);
      try {
        const response = await fetch(
          `https://viacep.com.br/ws/${digits}/json/`,
        );
        const data = await response.json();

        if (!data.erro) {
          form.setValue("street", data.logradouro || "");
          form.setValue("neighborhood", data.bairro || "");
          form.setValue("city", data.localidade || "");
          form.setValue("state", data.uf || "");
          // Foca no campo de número após preencher
          setTimeout(() => {
            const numberInput = document.querySelector(
              'input[name="number"]',
            ) as HTMLInputElement;
            numberInput?.focus();
          }, 100);
        }
      } catch (error) {
        console.error("Erro ao buscar CEP:", error);
      } finally {
        setLoadingCep(false);
      }
    }
  };

  useEffect(() => {
    if (customer) {
      form.reset({
        id: customer.id || undefined,
        name: customer.name || "",
        cpf: customer.cpf ? onlyDigits(customer.cpf) : "",
        birthday: customer.birthday || "",
        phone: customer.phone ? onlyDigits(customer.phone) : "",
        street: customer.street || "",
        number: customer.number || "",
        neighborhood: customer.neighborhood || "",
        city: customer.city || "",
        state: customer.state || "",
        zipCode: customer.zipCode ? onlyDigits(customer.zipCode) : "",
      });
      return;
    }
    form.reset({
      name: "",
      cpf: "",
      birthday: "",
      phone: "",
      street: "",
      number: "",
      neighborhood: "",
      city: "",
      state: "",
      zipCode: "",
    });
    return;
  }, [customer]);

  const { mutateAsync: save } = saveCustomer();

  async function handleSubmit(data: FormData) {
    const payload = {
      ...data,
      cpf: onlyDigits(data.cpf ?? ""),
      phone: onlyDigits(data.phone),
      zipCode: data.zipCode ? onlyDigits(data.zipCode) : undefined,
    };
    await save(payload);
    onClose();
  }

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <Form {...form}>
          <form className="space-y-4">
            <AlertDialogHeader>
              <AlertDialogTitle>
                {customer ? "Atualizar Cliente" : "Cadastrar Cliente"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                Digite e confirme os dados do cliente.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome</FormLabel>
                      <FormControl>
                        <Input type="text" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="cpf"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CPF</FormLabel>
                    <FormControl>
                      <PatternFormat
                        format="###.###.###-##"
                        mask="_"
                        placeholder="000.000.000-00"
                        customInput={Input}
                        value={field.value || ""}
                        onValueChange={(values: NumberFormatValues) =>
                          field.onChange(values.value)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="birthday"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data nascimento</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telefone</FormLabel>
                    <FormControl>
                      {(() => {
                        const digits = onlyDigits(field.value || "");
                        const isMobile = digits.length > 10;
                        const format = isMobile
                          ? "(##) #####-####"
                          : "(##) ####-####";
                        const placeholder = isMobile
                          ? "(11) 98765-4321"
                          : "(11) 3456-7890";
                        return (
                          <PatternFormat
                            format={format}
                            mask="_"
                            placeholder={placeholder}
                            customInput={Input}
                            value={field.value || ""}
                            onValueChange={(values: NumberFormatValues) =>
                              field.onChange(values.value)
                            }
                          />
                        );
                      })()}
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="zipCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CEP</FormLabel>
                    <FormControl>
                      <PatternFormat
                        format="#####-###"
                        mask="_"
                        placeholder="00000-000"
                        customInput={Input}
                        value={field.value || ""}
                        onValueChange={(values: NumberFormatValues) => {
                          field.onChange(values.value);
                          handleCepChange(values.value);
                        }}
                        disabled={loadingCep}
                      />
                    </FormControl>
                    {loadingCep && (
                      <p className="text-xs text-muted-foreground">
                        Buscando endereço...
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name="street"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rua</FormLabel>
                      <FormControl>
                        <Input type="text" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número</FormLabel>
                    <FormControl>
                      <Input type="text" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="neighborhood"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bairro</FormLabel>
                    <FormControl>
                      <Input type="text" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cidade</FormLabel>
                    <FormControl>
                      <Input type="text" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="state"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estado</FormLabel>
                    <FormControl>
                      <Input type="text" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={onClose}>Cancelar</AlertDialogCancel>
              <AlertDialogAction asChild>
                <Button type="button" onClick={form.handleSubmit(handleSubmit)}>
                  Salvar
                </Button>
              </AlertDialogAction>
            </AlertDialogFooter>
          </form>
        </Form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
