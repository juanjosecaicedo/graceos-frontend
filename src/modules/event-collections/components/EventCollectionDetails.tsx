"use client";

import { useEventCollection, useEventCollectionFinancials } from "../hooks/useEventCollections";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { Wallet, ShoppingCart, Plus, ArrowLeft, MoreHorizontal, History, Package } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PaymentForm } from "./PaymentForm";
import { useState } from "react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { useTranslation } from "@/context/i18n-context";

export function EventCollectionDetails({ id }: { id: number }) {
  const { data: eventCollectionResponse, isLoading: isLoadingEventCollection } = useEventCollection(id);
  const { data: financials, isLoading: isLoadingFin } = useEventCollectionFinancials(id);
  const [openPayment, setOpenPayment] = useState(false);
  const { t } = useTranslation();

  const eventCollection = eventCollectionResponse?.data;

  if (isLoadingEventCollection || isLoadingFin || !eventCollection) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-1/3 bg-slate-900" />
        <div className="grid gap-6 md:grid-cols-3">
          <Skeleton className="h-32 bg-slate-900" />
          <Skeleton className="h-32 bg-slate-900" />
          <Skeleton className="h-32 bg-slate-900" />
        </div>
      </div>
    );
  }

  const summary = financials?.summary || { totalPayments: 0, totalSales: 0 };
  const progress = eventCollection.totalAmount > 0 ? (summary.totalPayments / parseFloat(eventCollection.totalAmount.toString())) * 100 : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link href="/event-collections">
            <Button variant="outline" size="icon" className="border-slate-800 bg-slate-950/50 hover:bg-slate-900">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-100">{eventCollection.title}</h1>
            <p className="text-slate-400">{eventCollection.description || t("eventCollections.details.financial_management")}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="border-slate-800 bg-slate-950/50 hover:bg-slate-900">
            <MoreHorizontal className="h-4 w-4 mr-2" />
            {t("eventCollections.details.options")}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="relative overflow-hidden border-slate-800 bg-slate-950/40 backdrop-blur-md">
          <div className="absolute top-0 left-0 h-1 w-full bg-emerald-500/20" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-400 uppercase tracking-wider">{t("eventCollections.details.collection_goal")}</CardTitle>
            <Plus className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-100">{formatPrice(eventCollection.totalAmount)}</div>
            <div className="mt-4 space-y-2">
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                 <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${Math.min(progress, 100)}%` }} />
              </div>
              <div className="flex justify-between text-xs font-medium">
                <span className="text-emerald-500">{progress.toFixed(1)}%</span>
                <span className="text-slate-500">{t("eventCollections.details.completed")}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-slate-800 bg-slate-950/40 backdrop-blur-md">
          <div className="absolute top-0 left-0 h-1 w-full bg-blue-500/20" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-400 uppercase tracking-wider">{t("eventCollections.details.total_collected")}</CardTitle>
            <Wallet className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-100">{formatPrice(summary.totalPayments)}</div>
            <p className="mt-2 text-sm text-slate-400">
              <span className="text-blue-400 font-semibold">{financials?.payments?.length || 0}</span> {t("eventCollections.details.contributions")}
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-slate-800 bg-slate-950/40 backdrop-blur-md">
          <div className="absolute top-0 left-0 h-1 w-full bg-amber-500/20" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-400 uppercase tracking-wider">{t("eventCollections.details.sales_income")}</CardTitle>
            <ShoppingCart className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-100">{formatPrice(summary.totalSales)}</div>
            <p className="mt-2 text-sm text-slate-400">
              <span className="text-amber-400 font-semibold">{financials?.sales?.length || 0}</span> {t("eventCollections.details.items_sold")}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="payments" className="w-full">
        <TabsList className="w-full justify-start bg-slate-950/50 border-b border-slate-800 rounded-none h-12 p-0">
          <TabsTrigger value="payments" className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-500 data-[state=active]:bg-transparent px-6 h-full">
            <History className="h-4 w-4 mr-2" />
            {t("eventCollections.details.payments")}
          </TabsTrigger>
          <TabsTrigger value="items" className="rounded-none border-b-2 border-transparent data-[state=active]:border-amber-500 data-[state=active]:bg-transparent px-6 h-full">
            <Package className="h-4 w-4 mr-2" />
            {t("eventCollections.details.inventory")}
          </TabsTrigger>
          <TabsTrigger value="sales" className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-500 data-[state=active]:bg-transparent px-6 h-full">
            <ShoppingCart className="h-4 w-4 mr-2" />
            {t("eventCollections.details.sales")}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="payments" className="mt-8 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-slate-100">{t("eventCollections.details.payment_history")}</h2>
              <p className="text-sm text-slate-400">{t("eventCollections.details.payment_history_desc")}</p>
            </div>
            <Dialog open={openPayment} onOpenChange={setOpenPayment}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-900/20">
                  <Plus className="mr-2 h-4 w-4" /> {t("eventCollections.details.register_payment")}
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-slate-950 border-slate-800 text-slate-100 sm:max-w-[450px]">
                <DialogHeader>
                  <DialogTitle className="text-xl">{t("eventCollections.details.new_payment")}</DialogTitle>
                  <DialogDescription className="text-slate-400">
                    {t("eventCollections.details.new_payment_desc")}
                  </DialogDescription>
                </DialogHeader>
                <div className="mt-4">
                  <PaymentForm eventCollectionId={id} onSuccess={() => setOpenPayment(false)} />
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/30 overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-900/50">
                <TableRow className="border-slate-800">
                  <TableHead className="text-slate-400">{t("eventCollections.details.person")}</TableHead>
                  <TableHead className="text-slate-400">{t("eventCollections.details.amount")}</TableHead>
                  <TableHead className="text-slate-400">{t("eventCollections.details.method")}</TableHead>
                  <TableHead className="text-slate-400">{t("eventCollections.details.date")}</TableHead>
                  <TableHead className="text-slate-400 text-right">{t("eventCollections.details.status")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(financials?.payments?.length ?? 0) > 0 ? (
                  financials?.payments?.map((p: any) => (
                    <TableRow key={p.id} className="border-slate-800 hover:bg-slate-900/30 transition-colors">
                      <TableCell className="font-medium text-slate-200">{p.personName || `Miembro #${p.memberId}`}</TableCell>
                      <TableCell className="text-blue-400 font-semibold">{formatPrice(p.amount)}</TableCell>
                      <TableCell className="text-slate-400 capitalize">{p.paymentMethod}</TableCell>
                      <TableCell className="text-slate-400">{new Date(p.paymentDate).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-500 uppercase text-[10px]">
                          {p.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-slate-500 italic">
                      {t("eventCollections.details.no_payments")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="items" className="mt-8">
           <div className="flex flex-col items-center justify-center h-48 border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
             <Package className="h-10 w-10 text-slate-700 mb-2" />
             <p className="text-slate-500">{t("eventCollections.details.items_soon")}</p>
           </div>
        </TabsContent>
        
        <TabsContent value="sales" className="mt-8">
           <div className="flex flex-col items-center justify-center h-48 border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
             <ShoppingCart className="h-10 w-10 text-slate-700 mb-2" />
             <p className="text-slate-500">{t("eventCollections.details.sales_soon")}</p>
           </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
