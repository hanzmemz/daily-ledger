import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

const formSchema = z.object({
  name: z.string().min(1, "Sila masukkan nama simpanan"),
  target: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, "Sasaran mestilah nombor positif"),
  current: z.string().refine((val) => !isNaN(Number(val)) && Number(val) >= 0, "Simpanan semasa mestilah nombor"),
});

interface SavingGoal {
  id: string;
  name: string;
  target: number;
  current: number;
}

const SAVINGS_KEY = 'belanjawanku_savings';

export function SavingsDashboard() {
  const [goals, setGoals] = useState<SavingGoal[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(SAVINGS_KEY);
    if (saved) {
      setGoals(JSON.parse(saved));
    } else {
      const initial = [{ id: '1', name: 'Dana Kecemasan', target: 5000, current: 1200 }];
      setGoals(initial);
      localStorage.setItem(SAVINGS_KEY, JSON.stringify(initial));
    }
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      target: "",
      current: "0",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const newGoal: SavingGoal = {
      id: crypto.randomUUID(),
      name: values.name,
      target: Number(values.target),
      current: Number(values.current),
    };
    const updated = [...goals, newGoal];
    setGoals(updated);
    localStorage.setItem(SAVINGS_KEY, JSON.stringify(updated));
    setIsOpen(false);
    form.reset();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-heading font-semibold">Tabung Simpanan</h2>
        <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
          Tambah Tabung
        </Button>
      </div>

      <div className="grid gap-4">
        {goals.map((goal) => {
          const percentage = Math.min(Math.round((goal.current / goal.target) * 100), 100);
          return (
            <div key={goal.id} className="p-4 bg-white dark:bg-card border rounded-xl shadow-sm space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold">{goal.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    Sasaran: RM {goal.target.toLocaleString()}
                  </p>
                </div>
                <span className="text-sm font-bold text-primary">{percentage}%</span>
              </div>
              <Progress value={percentage} className="h-2" />
              <div className="flex justify-between text-xs font-medium">
                <span>RM {goal.current.toLocaleString()}</span>
                <span className="text-muted-foreground">Baki: RM {(goal.target - goal.current).toLocaleString()}</span>
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Tambah Tabung Simpanan</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama Tabung</FormLabel>
                    <FormControl>
                      <Input placeholder="Contoh: Melancong ke Tokyo" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="target"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sasaran (RM)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="5000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="current"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Simpanan Sedia Ada (RM)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit" className="w-full">Simpan Tabung</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
