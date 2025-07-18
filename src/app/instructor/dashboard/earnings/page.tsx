// src/app/instructor/dashboard/earnings/page.tsx
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DollarSign, Banknote, Edit, CheckCircle, Clock } from "lucide-react";

// Mock data - in a real app, this would be fetched from your database
const earningsData = {
  earningsThisMonth: 450.00,
  nextPayout: {
    amount: 450.00,
    date: "2024-08-15",
  },
  payoutAccount: {
    bank: "KBZ Bank",
    accountNumber: "**** **** **** 1234",
  },
  history: [
    { id: "p_123", amount: 320.00, dateInitiated: "2024-07-15", dateCompleted: "2024-07-17", status: "Completed" },
    { id: "p_122", amount: 280.00, dateInitiated: "2024-06-15", dateCompleted: "2024-06-18", status: "Completed" },
    { id: "p_121", amount: 410.00, dateInitiated: "2024-05-15", dateCompleted: "2024-05-17", status: "Completed" },
  ]
};

// Helper function to format dates consistently in UTC
const formatUTCDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC'
    });
};

const formatShortUTCDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()).toLocaleDateString('en-US', {
        timeZone: 'UTC'
    });
};

export default function EarningsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Earnings</h1>
        <p className="text-muted-foreground mt-1">Track your earnings and manage your payouts.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Earnings this Month (USD)</CardTitle>
            <DollarSign className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${earningsData.earningsThisMonth.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Based on completed classes in July 2024</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Next Payout</CardTitle>
            <Banknote className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${earningsData.nextPayout.amount.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Scheduled for {formatUTCDate(earningsData.nextPayout.date)}</p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid md:grid-cols-3 gap-6">
         <Card className="md:col-span-1">
            <CardHeader>
                <CardTitle>Payout Account</CardTitle>
                <CardDescription>Your earnings will be sent to this account.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                 <div>
                    <p className="font-semibold">{earningsData.payoutAccount.bank}</p>
                    <p className="text-muted-foreground text-sm">{earningsData.payoutAccount.accountNumber}</p>
                </div>
                <Button variant="outline" size="sm">
                    <Edit className="mr-2 h-4 w-4"/>
                    Change Account
                </Button>
            </CardContent>
        </Card>

        <Card className="md:col-span-2">
            <CardHeader>
            <CardTitle>Payout History</CardTitle>
            <CardDescription>A record of all payouts you have received.</CardDescription>
            </CardHeader>
            <CardContent>
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Amount</TableHead>
                    <TableHead className="hidden md:table-cell">Initiated</TableHead>
                    <TableHead>Completed</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {earningsData.history.map((payout) => (
                    <TableRow key={payout.id}>
                    <TableCell className="font-medium">${payout.amount.toFixed(2)}</TableCell>
                    <TableCell className="hidden md:table-cell">{formatShortUTCDate(payout.dateInitiated)}</TableCell>
                    <TableCell>{formatShortUTCDate(payout.dateCompleted)}</TableCell>
                    <TableCell className="text-right">
                        <Badge variant={payout.status === 'Completed' ? 'default' : 'secondary'} className="bg-green-500/10 text-green-500 border-green-500/20">
                            <CheckCircle className="mr-1 h-3 w-3" />
                            {payout.status}
                        </Badge>
                    </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
            </CardContent>
        </Card>
      </div>

    </div>
  );
}
