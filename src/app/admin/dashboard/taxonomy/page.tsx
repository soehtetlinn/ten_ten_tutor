// src/app/admin/dashboard/taxonomy/page.tsx
"use client";

import { useEffect, useState } from 'react';
import { useForm, useFieldArray, FormProvider, useFormContext } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { PlusCircle, Trash2, Loader2, Save, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    getAllCategories,
    addCategory,
    updateCategory,
    deleteCategory,
} from '@/lib/taxonomyService';
import type { CourseCategory } from '@/lib/types';


const departmentSchema = z.object({
  id: z.string().optional(), // For useFieldArray key
  name: z.string().min(1, 'Department name is required'),
  subjectLvlLabel: z.enum(['Subject', 'Level']),
  subjectLvlOptions: z.array(z.string().min(1, 'Option cannot be empty')).min(1, 'At least one subject/level option is required'),
});

const categorySchema = z.object({
  docId: z.string().optional(), // Firestore document ID
  name: z.string().min(1, 'Category name is required'),
  departments: z.array(departmentSchema),
});

const taxonomySchema = z.object({
  categories: z.array(categorySchema),
});

type TaxonomyFormValues = z.infer<typeof taxonomySchema>;

export default function TaxonomyManagementPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<(z.infer<typeof categorySchema> & { index: number }) | null>(null);
  const { toast } = useToast();

  const methods = useForm<TaxonomyFormValues>({
    resolver: zodResolver(taxonomySchema),
    defaultValues: { categories: [] },
  });

  const { control, handleSubmit, reset } = methods;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "categories",
    keyName: "fieldId", // Use a different key name to avoid conflicts with `id`
  });

  useEffect(() => {
    async function loadCategories() {
      setIsLoading(true);
      const data = await getAllCategories();
      const mappedData = data.map(d => ({ docId: d.id, name: d.name, departments: d.departments.map(dep => ({...dep, id: crypto.randomUUID()})) }));
      reset({ categories: mappedData });
      setIsLoading(false);
    }
    loadCategories();
  }, [reset]);
  
  const handleAddNewCategory = () => {
    append({
        name: `New Category ${fields.length + 1}`,
        departments: [{
            id: crypto.randomUUID(),
            name: "New Department",
            subjectLvlLabel: "Subject",
            subjectLvlOptions: ["New Subject"]
        }]
    })
  }
  
  const handleDeleteCategory = async () => {
    if (!categoryToDelete) return;

    // If it's a category that exists in the DB, delete it from there
    if (categoryToDelete.docId) {
        setIsSubmitting(true);
        try {
            await deleteCategory(categoryToDelete.docId);
            toast({ title: 'Success', description: 'Category deleted successfully from database.' });
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to delete category from database.', variant: 'destructive' });
            setIsSubmitting(false);
            setCategoryToDelete(null);
            return;
        } finally {
            setIsSubmitting(false);
        }
    }
    
    // Remove from the UI form state
    remove(categoryToDelete.index);
    setCategoryToDelete(null);
  }

  const onSubmit = async (data: TaxonomyFormValues) => {
    setIsSubmitting(true);
    try {
        for (const category of data.categories) {
            // Firestore payload should not contain the 'id' used by useFieldArray
            const categoryPayload = {
                name: category.name,
                departments: category.departments.map(({ id, ...dept }) => dept)
            };
            if (category.docId) {
                // This is an existing category, update it
                await updateCategory(category.docId, categoryPayload);
            } else {
                // This is a new category, add it
                await addCategory(categoryPayload);
            }
        }
        
        toast({ title: 'Success', description: 'Taxonomy saved successfully.' });
        
        // Reload data from Firestore to get the latest state including new doc IDs
        const reloadedData = await getAllCategories();
        const mappedData = reloadedData.map(d => ({ docId: d.id, name: d.name, departments: d.departments.map(dep => ({...dep, id: crypto.randomUUID()})) }));
        reset({ categories: mappedData });

    } catch (error) {
        console.error(error);
        toast({ title: 'Error', description: 'Failed to save taxonomy.', variant: 'destructive' });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  if (isLoading) {
    return <div className="flex justify-center items-center h-[calc(100vh-10rem)]"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Manage Course Taxonomy</h1>
        <p className="text-muted-foreground mt-1">
          Add, edit, or delete the categories, departments, and subjects for courses.
        </p>
      </div>

      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Course Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="multiple" className="w-full space-y-4">
                {fields.map((categoryField, catIndex) => (
                  <AccordionItem key={categoryField.fieldId} value={`category-${catIndex}`} className="p-4 border rounded-lg bg-secondary/50">
                    <div className="flex justify-between items-center">
                      <AccordionTrigger className="flex-1 hover:no-underline">
                        <FormField
                            control={control}
                            name={`categories.${catIndex}.name`}
                            render={({ field }) => (
                                <Input {...field} className="text-lg font-semibold border-none shadow-none focus-visible:ring-1"/>
                            )}
                        />
                      </AccordionTrigger>
                      <Button type="button" variant="ghost" size="icon" onClick={() => setCategoryToDelete({ ...methods.getValues(`categories.${catIndex}`), index: catIndex })}>
                          <Trash2 className="h-5 w-5 text-destructive"/>
                      </Button>
                    </div>
                    <AccordionContent className="pt-4">
                      <DepartmentsArray catIndex={catIndex} />
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-4 border-t pt-6">
               <Button type="button" variant="outline" onClick={handleAddNewCategory}>
                 <PlusCircle className="mr-2" /> Add New Category
               </Button>
               <Button type="submit" disabled={isSubmitting}>
                 {isSubmitting ? <Loader2 className="mr-2 animate-spin"/> : <Save className="mr-2"/>} Save All Changes
               </Button>
            </CardFooter>
          </Card>
        </form>
      </FormProvider>

      <AlertDialog open={!!categoryToDelete} onOpenChange={(open) => !open && setCategoryToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the category "{categoryToDelete?.name}" and all its departments. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCategory} disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function DepartmentsArray({ catIndex }: { catIndex: number }) {
  const { control } = useFormContext<TaxonomyFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: `categories.${catIndex}.departments`,
  });

  return (
    <div className="space-y-4 pl-4 border-l-2">
      {fields.map((departmentField, deptIndex) => (
        <Card key={departmentField.id} className="p-4 bg-background">
            <CardHeader className="flex flex-row items-center justify-between p-0 mb-4">
                <CardTitle className="text-base">Department</CardTitle>
                <Button type="button" variant="ghost" size="icon" onClick={() => remove(deptIndex)}><Trash2 className="h-4 w-4"/></Button>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
                <FormField
                    control={control}
                    name={`categories.${catIndex}.departments.${deptIndex}.name`}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Department Name</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="e.g., Test Prep"/>
                            </FormControl>
                            <FormMessage/>
                        </FormItem>
                    )}
                />
                <FormField
                    control={control}
                    name={`categories.${catIndex}.departments.${deptIndex}.subjectLvlLabel`}
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Label for Third Dropdown</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="Subject">Subject</SelectItem>
                            <SelectItem value="Level">Level</SelectItem>
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <SubjectLvlOptionsArray catIndex={catIndex} deptIndex={deptIndex} />
            </CardContent>
        </Card>
      ))}
      <Button type="button" variant="ghost" onClick={() => append({ id: crypto.randomUUID(), name: "New Department", subjectLvlLabel: "Subject", subjectLvlOptions: ["New Subject"] })}>
        <PlusCircle className="mr-2" /> Add Department
      </Button>
    </div>
  );
}

function SubjectLvlOptionsArray({ catIndex, deptIndex }: { catIndex: number; deptIndex: number }) {
  const { control } = useFormContext<TaxonomyFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: `categories.${catIndex}.departments.${deptIndex}.subjectLvlOptions`,
  });

  return (
    <div className="space-y-2">
      <FormLabel>Subject/Level Options</FormLabel>
      <div className="space-y-2">
        {fields.map((optionField, optionIndex) => (
            <div key={optionField.id} className="flex items-center gap-2">
            <FormField
                control={control}
                name={`categories.${catIndex}.departments.${deptIndex}.subjectLvlOptions.${optionIndex}`}
                render={({ field }) => (
                <FormItem className="flex-1">
                    <FormControl>
                        <Input {...field} placeholder="e.g., Beginner"/>
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
            <Button type="button" variant="ghost" size="icon" onClick={() => remove(optionIndex)}><X className="h-4 w-4"/></Button>
            </div>
        ))}
      </div>
      <Button type="button" size="sm" variant="outline" onClick={() => append("New Option")}>
        <PlusCircle className="mr-2 h-4 w-4" /> Add Option
      </Button>
    </div>
  );
}
