import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { downloadBuildArtifact } from '@/lib/buildApi';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, ExternalLink, Clock, CheckCircle, XCircle, Loader2, ArrowLeft } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

interface Build {
  id: string;
  app_name: string;
  package_name: string;
  website_url: string;
  status: 'pending' | 'building' | 'completed' | 'failed';
  download_url: string | null;
  error_message: string | null;
  created_at: string;
  theme_color: string;
}

export default function BuildHistory() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [builds, setBuilds] = useState<Build[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) {
      fetchBuilds();
    } else if (!authLoading && !user) {
      setLoading(false);
    }
  }, [user, authLoading]);

  const fetchBuilds = async () => {
    const { data, error } = await supabase
      .from('app_builds')
      .select('*')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching builds:', error);
    } else {
      setBuilds(data as Build[]);
    }
    setLoading(false);
  };

  const getStatusBadge = (status: Build['status']) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="gap-1"><Clock className="w-3 h-3" /> Pending</Badge>;
      case 'building':
        return <Badge variant="secondary" className="gap-1 bg-accent text-accent-foreground"><Loader2 className="w-3 h-3 animate-spin" /> Building</Badge>;
      case 'completed':
        return <Badge variant="secondary" className="gap-1 bg-primary/20 text-primary"><CheckCircle className="w-3 h-3" /> Completed</Badge>;
      case 'failed':
        return <Badge variant="destructive" className="gap-1"><XCircle className="w-3 h-3" /> Failed</Badge>;
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-64" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-32" />
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
          <Card className="max-w-md w-full text-center">
            <CardHeader>
              <CardTitle>Sign in required</CardTitle>
              <CardDescription>
                Please sign in to view your build history.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/login">
                <Button>Sign In</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Link to="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Build History</h1>
              <p className="text-muted-foreground">View all your past app builds</p>
            </div>
          </div>

          {builds.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <p className="text-muted-foreground mb-4">No builds yet</p>
                <Link to="/#builder">
                  <Button>Create Your First App</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {builds.map((build) => (
                <Card key={build.id} className="overflow-hidden">
                  <div className="flex items-start gap-4 p-6">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-lg shrink-0"
                      style={{ backgroundColor: build.theme_color }}
                    >
                      {build.app_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="font-semibold text-lg">{build.app_name}</h3>
                        {getStatusBadge(build.status)}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {build.package_name}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <a
                          href={build.website_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-foreground flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          {new URL(build.website_url).hostname}
                        </a>
                        <span>
                          {formatDistanceToNow(new Date(build.created_at), { addSuffix: true })}
                        </span>
                      </div>
                      {build.error_message && (
                        <p className="mt-2 text-sm text-destructive line-clamp-2">
                          {build.error_message}
                        </p>
                      )}
                    </div>
                    {build.status === 'completed' && build.download_url && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={downloadingId === build.id + '-aab'}
                          onClick={async () => {
                            setDownloadingId(build.id + '-aab');
                            try {
                              await downloadBuildArtifact(build.id, 'aab');
                            } catch (err: any) {
                              toast({ title: 'Download failed', description: err.message, variant: 'destructive' });
                            } finally {
                              setDownloadingId(null);
                            }
                          }}
                        >
                          {downloadingId === build.id + '-aab' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                          AAB
                        </Button>
                        <Button
                          size="sm"
                          disabled={downloadingId === build.id + '-apk'}
                          onClick={async () => {
                            setDownloadingId(build.id + '-apk');
                            try {
                              await downloadBuildArtifact(build.id, 'apk');
                            } catch (err: any) {
                              toast({ title: 'Download failed', description: err.message, variant: 'destructive' });
                            } finally {
                              setDownloadingId(null);
                            }
                          }}
                        >
                          {downloadingId === build.id + '-apk' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                          APK
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
