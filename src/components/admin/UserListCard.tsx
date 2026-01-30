import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  User, 
  CheckCircle2, 
  Clock, 
  CreditCard, 
  Loader2,
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowLeft
} from 'lucide-react';
import { format } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface UserProfile {
  id: string;
  user_id: string;
  display_name: string | null;
  created_at: string;
}

interface PaymentRecord {
  id: string;
  user_id: string;
  payment_status: string;
  payment_reference: string | null;
  amount: number | null;
  currency: string | null;
  paid_at: string | null;
  created_at: string;
}

interface UserListCardProps {
  users: UserProfile[];
  payments: Record<string, PaymentRecord[]>;
  isLoading: boolean;
  title: string;
  description: string;
  onMarkAsPaid: (user: UserProfile) => void;
  onDeleteUser: (user: UserProfile) => void;
  onDeletePayment: (payment: PaymentRecord) => void;
  onBack?: () => void;
  showBackButton?: boolean;
}

export function UserListCard({
  users,
  payments,
  isLoading,
  title,
  description,
  onMarkAsPaid,
  onDeleteUser,
  onDeletePayment,
  onBack,
  showBackButton = false,
}: UserListCardProps) {
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);
  const [deleteUserDialog, setDeleteUserDialog] = useState<UserProfile | null>(null);
  const [deletePaymentDialog, setDeletePaymentDialog] = useState<PaymentRecord | null>(null);

  const getPaymentStatus = (userId: string) => {
    const userPayments = payments[userId] || [];
    const paidPayment = userPayments.find(p => p.payment_status === 'paid');
    if (paidPayment) return 'paid';
    if (userPayments.length > 0) return 'pending';
    return 'none';
  };

  const formatCurrency = (amount: number | null, currency: string | null) => {
    if (amount === null) return 'N/A';
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: currency || 'KES',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (users.length === 0) {
    return (
      <Card>
        <CardHeader>
          {showBackButton && onBack && (
            <Button variant="ghost" size="sm" onClick={onBack} className="w-fit mb-2">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to search
            </Button>
          )}
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="py-12 text-center">
          <User className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
          <p className="text-muted-foreground">No users found</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          {showBackButton && onBack && (
            <Button variant="ghost" size="sm" onClick={onBack} className="w-fit mb-2">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to search
            </Button>
          )}
          <CardTitle>{title}</CardTitle>
          <CardDescription>
            {description} ({users.length} user{users.length !== 1 ? 's' : ''})
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.map((userProfile) => {
              const status = getPaymentStatus(userProfile.user_id);
              const userPayments = payments[userProfile.user_id] || [];
              const isExpanded = expandedUserId === userProfile.user_id;
              
              return (
                <div
                  key={userProfile.id}
                  className="border border-border rounded-lg bg-muted/30"
                >
                  <div className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="font-semibold">
                            {userProfile.display_name || 'No name'}
                          </span>
                          {status === 'paid' && (
                            <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              Paid
                            </Badge>
                          )}
                          {status === 'pending' && (
                            <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                              <Clock className="w-3 h-3 mr-1" />
                              Pending
                            </Badge>
                          )}
                          {status === 'none' && (
                            <Badge variant="outline">
                              <CreditCard className="w-3 h-3 mr-1" />
                              No Payment
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          User ID: <span className="font-mono text-xs">{userProfile.user_id}</span>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Joined: {format(new Date(userProfile.created_at), 'MMM d, yyyy')}
                        </p>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {status !== 'paid' && (
                          <Button
                            size="sm"
                            onClick={() => onMarkAsPaid(userProfile)}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1" />
                            Mark as Paid
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setExpandedUserId(isExpanded ? null : userProfile.user_id)}
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 mr-1" />
                          ) : (
                            <ChevronDown className="w-4 h-4 mr-1" />
                          )}
                          {userPayments.length > 0 ? `${userPayments.length} Payment${userPayments.length > 1 ? 's' : ''}` : 'Details'}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setDeleteUserDialog(userProfile)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Expanded Payment Details */}
                  {isExpanded && (
                    <div className="border-t border-border p-4 bg-background/50">
                      <h4 className="text-sm font-medium mb-3">Payment History</h4>
                      {userPayments.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No payment records</p>
                      ) : (
                        <div className="space-y-2">
                          {userPayments.map((payment) => (
                            <div
                              key={payment.id}
                              className="flex items-center justify-between p-3 rounded-md bg-muted/50 text-sm"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <Badge 
                                    variant={payment.payment_status === 'paid' ? 'default' : 'secondary'}
                                    className={payment.payment_status === 'paid' ? 'bg-success text-success-foreground' : ''}
                                  >
                                    {payment.payment_status}
                                  </Badge>
                                  <span className="text-muted-foreground">
                                    {formatCurrency(payment.amount, payment.currency)}
                                  </span>
                                </div>
                                {payment.payment_reference && (
                                  <p className="text-xs text-muted-foreground font-mono">
                                    Ref: {payment.payment_reference}
                                  </p>
                                )}
                                <p className="text-xs text-muted-foreground">
                                  Created: {format(new Date(payment.created_at), 'MMM d, yyyy HH:mm')}
                                  {payment.paid_at && ` • Paid: ${format(new Date(payment.paid_at), 'MMM d, yyyy HH:mm')}`}
                                </p>
                              </div>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                onClick={() => setDeletePaymentDialog(payment)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Delete User Dialog */}
      <AlertDialog open={!!deleteUserDialog} onOpenChange={() => setDeleteUserDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deleteUserDialog?.display_name}</strong>? 
              This will remove their profile. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteUserDialog) {
                  onDeleteUser(deleteUserDialog);
                  setDeleteUserDialog(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Payment Dialog */}
      <AlertDialog open={!!deletePaymentDialog} onOpenChange={() => setDeletePaymentDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Payment Record</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this payment record? 
              {deletePaymentDialog?.payment_status === 'paid' && (
                <span className="block mt-2 text-destructive font-medium">
                  Warning: This is a paid record. Deleting it may affect user access.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deletePaymentDialog) {
                  onDeletePayment(deletePaymentDialog);
                  setDeletePaymentDialog(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}