 import { useState, useEffect, useRef } from 'react';
 import { useNavigate, Link } from 'react-router-dom';
 import Hls from 'hls.js';
 import { supabase } from '@/integrations/supabase/client';
 import { Button } from '@/components/ui/button';
 import { Input } from '@/components/ui/input';
 import { Label } from '@/components/ui/label';
 import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
 import { ArrowLeft, Lock, Loader2 } from 'lucide-react';
 import { useToast } from '@/hooks/use-toast';
 
 export default function ResetPassword() {
   const [password, setPassword] = useState('');
   const [confirmPassword, setConfirmPassword] = useState('');
   const [isLoading, setIsLoading] = useState(false);
   const [isVideoReady, setIsVideoReady] = useState(false);
   const navigate = useNavigate();
   const { toast } = useToast();
   const videoRef = useRef<HTMLVideoElement>(null);
 
   useEffect(() => {
     const video = videoRef.current;
     if (!video) return;
 
     const src = "/videos/bg-video.m3u8";
     let hls: Hls | null = null;
 
     const handleVideoReady = () => {
       setIsVideoReady(true);
     };
 
     video.addEventListener('canplay', handleVideoReady);
 
     if (Hls.isSupported()) {
       hls = new Hls({
         enableWorker: true,
         lowLatencyMode: false,
       });
       hls.loadSource(src);
       hls.attachMedia(video);
       hls.on(Hls.Events.MANIFEST_PARSED, () => {
         hls?.startLoad(0);
         video.play().catch(() => {});
       });
     } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
       video.src = src;
       video.play().catch(() => {});
     } else {
       video.src = "/videos/bg-video.m2ts";
       video.play().catch(() => {});
     }
 
     return () => {
       video.removeEventListener('canplay', handleVideoReady);
       hls?.destroy();
     };
   }, []);
 
   const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     
     if (password !== confirmPassword) {
       toast({
         title: 'Error',
         description: 'Passwords do not match.',
         variant: 'destructive',
       });
       return;
     }
 
     if (password.length < 6) {
       toast({
         title: 'Error',
         description: 'Password must be at least 6 characters.',
         variant: 'destructive',
       });
       return;
     }
 
     setIsLoading(true);
 
     const { error } = await supabase.auth.updateUser({ password });
 
     if (error) {
       toast({
         title: 'Error',
         description: error.message,
         variant: 'destructive',
       });
     } else {
       toast({
         title: 'Password updated',
         description: 'Your password has been reset successfully.',
       });
       navigate('/login');
     }
 
     setIsLoading(false);
   };
 
   return (
     <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
       {/* Video background */}
       <div className="absolute inset-0 z-0 bg-background">
         <video
           ref={videoRef}
           autoPlay
           loop
           muted
           playsInline
           preload="auto"
           aria-hidden="true"
           className={`w-full h-full object-cover transition-opacity duration-500 ${isVideoReady ? 'opacity-100' : 'opacity-0'}`}
           style={{ filter: 'saturate(1.08) contrast(1.05)' }}
         />
         <div className="absolute inset-0 bg-background/35" />
         <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/10 to-background/60" />
       </div>
 
       {/* Back to login button */}
       <Link 
         to="/login" 
         className="absolute top-6 left-6 z-20 flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors glass px-4 py-2 rounded-lg"
       >
         <ArrowLeft className="w-4 h-4" />
         <span className="text-sm font-medium">Back to Login</span>
       </Link>
 
       <Card className="w-full max-w-md relative z-10 glass">
         <CardHeader className="text-center">
           <div className="flex justify-center mb-4">
             <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-md">
               <Lock className="w-6 h-6 text-primary-foreground" />
             </div>
           </div>
           <CardTitle className="text-2xl">Set new password</CardTitle>
           <CardDescription>
             Enter your new password below.
           </CardDescription>
         </CardHeader>
         <form onSubmit={handleSubmit}>
           <CardContent className="space-y-4">
             <div className="space-y-2">
               <Label htmlFor="password">New Password</Label>
               <Input
                 id="password"
                 type="password"
                 placeholder="••••••••"
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
                 required
               />
             </div>
             <div className="space-y-2">
               <Label htmlFor="confirmPassword">Confirm Password</Label>
               <Input
                 id="confirmPassword"
                 type="password"
                 placeholder="••••••••"
                 value={confirmPassword}
                 onChange={(e) => setConfirmPassword(e.target.value)}
                 required
               />
             </div>
           </CardContent>
           <CardFooter>
             <Button type="submit" className="w-full" disabled={isLoading}>
               {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
               Reset Password
             </Button>
           </CardFooter>
         </form>
       </Card>
     </div>
   );
 }