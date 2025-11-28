"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { SettingsSchema } from "@/lib/types";
import { useLocalStorage } from "@/lib/hooks/use-local-storage";
import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  saveSettings,
  loadSettingsFromStorage,
  getSettings,
} from "@/lib/redux/slices/settingsSlice";

export default function SettingsPage() {
  const { toast } = useToast();
  const dispatch = useDispatch();
  const { settings, status } = useSelector((state) => state.settings);
  const [localSettings, setLocalSettings] = useLocalStorage(
    "app-settings",
    settings
  );

  const form = useForm({
    resolver: zodResolver(SettingsSchema),
    defaultValues: settings,
  });

  useEffect(() => {
    const storedSettings = JSON.parse(localStorage.getItem("app-settings"));
    if (storedSettings) {
      dispatch(loadSettingsFromStorage(storedSettings));
    }
  }, [dispatch]);

  useEffect(() => {
    form.reset(settings);
  }, [settings, form]);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings, setLocalSettings]);

  useEffect(() => {
    dispatch(getSettings());
    // .then(() => {
    //   toast({
    //     title: "Settings loaded",
    //     description: "Your new settings have been loaded successfully.",
    //   });
    // });
  }, []);

  function onSubmit(values) {
    dispatch(saveSettings(values)).then(() => {
      toast({
        title: "Settings Saved",
        description: "Your new settings have been saved successfully.",
      });
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
      <Card className="max-w-2xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Application Settings</CardTitle>
              <CardDescription>
                Manage your LegalMate AI assistant settings here.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="apiKey"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>API Key</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Enter your API key"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Your API key for accessing external AI services.
                    </FormDescription>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="useLocalAI"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Use Local AI</FormLabel>
                      <FormDescription>
                        Use the local, simulated AI for responses.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="useRAG"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Enable RAG</FormLabel>
                      <FormDescription>
                        Enable Retrieval-Augmented Generation from your data.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={status === "loading"}>
                {status === "loading" ? "Saving..." : "Save Settings"}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
