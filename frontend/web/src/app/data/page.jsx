"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LegalDataSchema } from "@/lib/types";
import { useLocalStorage } from "@/lib/hooks/use-local-storage";
import { Badge } from "@/components/ui/badge";
import { Eye, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  addLegalData,
  deleteLegalData,
  getLegalData,
  getLegalDataTypes,
  loadDataFromStorage,
} from "@/lib/redux/slices/dataSlice";
import Link from "next/link";

function AddDataForm({ onAdd }) {
  const dispatch = useDispatch();
  const { types } = useSelector((state) => state.data);
  const [localData, setLocalData] = useLocalStorage("legalData", []);

  const formSchema = LegalDataSchema(types).omit({ id: true });
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      type: types.length > 0 ? types[0] : "",
    },
  });

  async function onSubmit(values) {
    console.log(values);

    await dispatch(addLegalData(values));
    form.reset();
    onAdd();
  }

  useEffect(() => {
    const legalData = JSON.parse(localStorage.getItem("legalData") || "[]");
    dispatch(loadDataFromStorage(legalData));
  }, [dispatch]);

  const { legalData } = useSelector((state) => state.data);

  useEffect(() => {
    setLocalData(legalData);
  }, [legalData, setLocalData]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Legal Data</CardTitle>
        <CardDescription>
          Enter the details of the legal document or case.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Property Dispute Case"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter a summary of the case..."
                      className="min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a legal type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {types.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                      {/* <SelectItem value="Civil">Civil</SelectItem>
                      <SelectItem value="Criminal">Criminal</SelectItem>
                      <SelectItem value="Corporate">Corporate</SelectItem>
                      <SelectItem value="Intellectual Property">
                        Intellectual Property
                      </SelectItem>
                      <SelectItem value="Other">Other</SelectItem> */}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit">Add Data</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

function ViewData() {
  const dispatch = useDispatch();
  const { legalData: data } = useSelector((state) => state.data);
  const [localData, setLocalData] = useLocalStorage("legalData", []);

  useEffect(() => {
    const storedData = JSON.parse(localStorage.getItem("legalData") || "[]");
    if (storedData.length > 0) {
      dispatch(loadDataFromStorage(storedData));
    }
  }, [dispatch]);

  useEffect(() => {
    setLocalData(data);
  }, [data, setLocalData]);

  useEffect(() => {
    dispatch(getLegalData());
    dispatch(getLegalDataTypes());
  }, [dispatch]);

  const handleDelete = (idToDelete) => {
    dispatch(deleteLegalData(idToDelete));
  };

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 py-20 text-center">
        <h3 className="text-lg font-semibold text-muted-foreground">
          No Data Found
        </h3>
        <p className="text-sm text-muted-foreground">
          Add new legal data to see it here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {data.map((item) => (
        <Card key={item._id} className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex justify-between items-start">
              <span className="break-words">{item.title}</span>
            </CardTitle>
            <CardDescription>
              <Badge variant="secondary">{item.type}</Badge>
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <p className="text-sm text-muted-foreground line-clamp-4">
              {item.description}
            </p>
          </CardContent>
          {/* <CardFooter>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" className="ml-auto">
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete
                  this data entry.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => handleDelete(item.id)}>
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardFooter> */}
          <CardFooter>
            <Link href={`/data/${item._id}`}>
              <Button variant="outline" size="sm" className="ml-auto">
                <Eye className="mr-2 h-4 w-4" /> View
              </Button>
            </Link>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

export default function DataPage() {
  const [activeTab, setActiveTab] = React.useState("view");

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Data Management</h1>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-sm">
          <TabsTrigger value="view">View All</TabsTrigger>
          <TabsTrigger value="add">Add New</TabsTrigger>
        </TabsList>
        <TabsContent value="view" className="mt-6">
          <ViewData />
        </TabsContent>
        <TabsContent value="add" className="mt-6">
          <AddDataForm onAdd={() => setActiveTab("view")} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
