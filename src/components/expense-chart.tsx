'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent, ChartTooltip } from '@/components/ui/chart';
import { formatCurrency } from '@/lib/utils';

interface ExpenseChartProps {
    data: { name: string; total: number }[];
}

const chartConfig = {
    total: {
      label: "Total",
      color: "hsl(var(--primary))",
    },
};

export function ExpenseChart({ data }: ExpenseChartProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Expense Breakdown</CardTitle>
                <CardDescription>A summary of your spending by category.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                    <BarChart accessibilityLayer data={data} margin={{ top: 20, right: 20, left: 20, bottom: 5 }}>
                        <XAxis
                            dataKey="name"
                            stroke="hsl(var(--foreground))"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="hsl(var(--foreground))"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => formatCurrency(value)}
                        />
                        <Tooltip
                            cursor={false}
                            content={<ChartTooltipContent formatter={(value) => formatCurrency(value as number)} />}
                         />
                        <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
}
