import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { useAdminStatus } from '@/hooks/useAdminStatus';
import { supabase } from '@/integrations/supabase/client';
import { AdminAnalytics } from '@/components/AdminAnalytics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { 
  Shield, 
  Search, 
  CheckCircle2, 
  Clock, 
  CreditCard, 
  User,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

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

const Admin = () => {
  const { user } = useAuth();
  const { isAdmin, isLoading: adminLoading } = useAdminStatus();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [payments, setPayments] = useState<Record<string, PaymentRecord[]>>({});
  const [isSearching, setIsSearching] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [isMarkingPaid, setIsMarkingPaid] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      navigate('/');
    }
  }, [isAdmin, adminLoading, navigate]);

  const searchUsers = async () => {
    if (!searchQuery.trim()) {
      toast({
        title: 'Enter a search term',
        description: 'Please enter a name or email to search',
        variant: 'destructive',
      });
      return;
    }

    setIsSearching(true);
    
    const { data: profileData, error } = await supabase
      .from('profiles')
      .select('*')
      .ilike('display_name', `%${searchQuery}%`)
      .limit(20);

    if (error) {
      toast({
        title: 'Search failed',
        description: error.message,
        variant: 'destructive',
      });
      setIsSearching(false);
      return;
    }

    setUsers(profileData || []);

    // Fetch payment status for all found users
    if (profileData && profileData.length > 0) {
      const userIds = profileData.map(p => p.user_id);
      const { data: paymentData } = await supabase
        .from('user_payments')
        .select('*')
        .in('user_id', userIds);

      const paymentsByUser: Record<string, PaymentRecord[]> = {};
      paymentData?.forEach(payment => {
        if (!paymentsByUser[payment.user_id]) {
          paymentsByUser[payment.user_id] = [];
        }
        paymentsByUser[payment.user_id].push(payment);
      });
      setPayments(paymentsByUser);
    }

    setIsSearching(false);
  };

  const handleMarkAsPaid = async () => {
    if (!selectedUser) return;

    setIsMarkingPaid(true);

    // Check if payment record exists
    const existingPayments = payments[selectedUser.user_id] || [];
    const hasPaidRecord = existingPayments.some(p => p.payment_status === 'paid');

    if (hasPaidRecord) {
      toast({
        title: 'Already paid',
        description: 'This user already has a paid status.',
      });
      setIsMarkingPaid(false);
      setShowConfirmDialog(false);
      return;
    }

    // Check if there's a pending payment to update
    const pendingPayment = existingPayments.find(p => p.payment_status === 'pending');

    if (pendingPayment) {
      // Update existing pending payment
      const { error } = await supabase
        .from('user_payments')
        .update({
          payment_status: 'paid',
          paid_at: new Date().toISOString(),
          payment_reference: `ADMIN_MANUAL_${Date.now()}`,
        })
        .eq('id', pendingPayment.id);

      if (error) {
        toast({
          title: 'Failed to update payment',
          description: error.message,
          variant: 'destructive',
        });
        setIsMarkingPaid(false);
        return;
      }
    } else {
      // Create new paid record
      const { error } = await supabase
        .from('user_payments')
        .insert({
          user_id: selectedUser.user_id,
          payment_status: 'paid',
          paid_at: new Date().toISOString(),
          payment_reference: `ADMIN_MANUAL_${Date.now()}`,
          amount: 0,
          currency: 'KES',
        });

      if (error) {
        toast({
          title: 'Failed to create payment',
          description: error.message,
          variant: 'destructive',
        });
        setIsMarkingPaid(false);
        return;
      }
    }

    toast({
      title: 'Payment marked as paid',
      description: `${selectedUser.display_name} now has access to the app builder.`,
    });

    // Refresh the search results
    await searchUsers();
    setIsMarkingPaid(false);
    setShowConfirmDialog(false);
    setSelectedUser(null);
  };

  const getPaymentStatus = (userId: string) => {
    const userPayments = payments[userId] || [];
    const paidPayment = userPayments.find(p => p.payment_status === 'paid');
    if (paidPayment) return 'paid';
    if (userPayments.length > 0) return 'pending';
    return 'none';
  };

  if (adminLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 py-8 md:py-12">
          <div className="container mx-auto px-4 max-w-4xl">
            <Skeleton className="h-8 w-48 mb-8" />
            <Skeleton className="h-64 w-full" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="flex items-center gap-3 mb-8">
            <Shield className="w-8 h-8 text-primary" />
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Admin Dashboard
            </h1>
          </div>

          {/* Analytics Cards */}
          <AdminAnalytics />

          {/* Search Users Card */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="w-5 h-5 text-primary" />
                Search Users
              </CardTitle>
              <CardDescription>
                Find users by name to manage their payment status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Input
                  placeholder="Search by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && searchUsers()}
                  className="flex-1"
                />
                <Button onClick={searchUsers} disabled={isSearching}>
                  {isSearching ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  <span className="ml-2">Search</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Search Results */}
          {users.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Search Results</CardTitle>
                <CardDescription>
                  Found {users.length} user{users.length !== 1 ? 's' : ''}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users.map((userProfile) => {
                    const status = getPaymentStatus(userProfile.user_id);
                    return (
                      <div
                        key={userProfile.id}
                        className="border border-border rounded-lg p-4 bg-muted/30"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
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
                          <div className="flex gap-2">
                            {status !== 'paid' && (
                              <Button
                                size="sm"
                                onClick={() => {
                                  setSelectedUser(userProfile);
                                  setShowConfirmDialog(true);
                                }}
                              >
                                <CheckCircle2 className="w-4 h-4 mr-1" />
                                Mark as Paid
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Empty state */}
          {!isSearching && users.length === 0 && searchQuery && (
            <Card>
              <CardContent className="py-12 text-center">
                <User className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                <p className="text-muted-foreground">No users found matching your search</p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
              Confirm Payment
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to mark <strong>{selectedUser?.display_name}</strong> as paid?
              This will give them full access to the app builder.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowConfirmDialog(false);
                setSelectedUser(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleMarkAsPaid} disabled={isMarkingPaid}>
              {isMarkingPaid ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <CheckCircle2 className="w-4 h-4 mr-2" />
              )}
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Footer />
    </div>
  );
};

export default Admin;
