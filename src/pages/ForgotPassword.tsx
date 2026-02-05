 import { useState, useEffect, useRef } from 'react';
 import { Link } from 'react-router-dom';
 import Hls from 'hls.js';
 import { supabase } from '@/integrations/supabase/client';
 import { Button } from '@/components/ui/button';
 import { Input } from '@/components/ui/input';
 import { Label } from '@/components/ui/label';
 import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
 import { ArrowLeft, Mail, Loader2, CheckCircle } from 'lucide-react';
 import { useToast } from '@/hooks/use-toast';
 
 export default function ForgotPassword() {
   const [email, setEmail] = useState('');
   const [isLoading, setIsLoading] = useState(false);
   const [isEmailSent, setIsEmailSent] = useState(false);
   const [isVideoReady, setIsVideoReady] = useState(false);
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
     setIsLoading(true);
 
     const { error } = await supabase.auth.resetPasswordForEmail(email, {
       redirectTo: `${window.location.origin}/reset-password`,
     });
 
     if (error) {
       toast({
         title: 'Error',
         description: error.message,
         variant: 'destructive',
       });
     } else {
       setIsEmailSent(true);
       toast({
         title: 'Email sent',
         description: 'Check your inbox for the password reset link.',
       });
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
               {isEmailSent ? (
                 <CheckCircle className="w-6 h-6 text-primary-foreground" />
               ) : (
                 <Mail className="w-6 h-6 text-primary-foreground" />
               )}
             </div>
           </div>
           <CardTitle className="text-2xl">
             {isEmailSent ? 'Check your email' : 'Forgot password?'}
           </CardTitle>
           <CardDescription>
             {isEmailSent 
               ? 'We sent a password reset link to your email address.'
               : "No worries, we'll send you reset instructions."}
           </CardDescription>
         </CardHeader>
         
         {!isEmailSent ? (
           <form onSubmit={handleSubmit}>
             <CardContent className="space-y-4">
               <div className="space-y-2">
                 <Label htmlFor="email">Email</Label>
                 <Input
                   id="email"
                   type="email"
                   placeholder="you@example.com"
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                   required
                 />
               </div>
             </CardContent>
             <CardFooter className="flex flex-col gap-4">
               <Button type="submit" className="w-full" disabled={isLoading}>
                 {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                 Send Reset Link
               </Button>
               <p className="text-sm text-muted-foreground text-center">
                 Remember your password?{' '}
                 <Link to="/login" className="text-primary hover:underline">
                   Sign in
                 </Link>
               </p>
             </CardFooter>
           </form>
         ) : (
           <CardFooter className="flex flex-col gap-4">
             <Button asChild className="w-full">
               <Link to="/login">Back to Login</Link>
             </Button>
             <button 
               type="button"
               onClick={() => setIsEmailSent(false)}
               className="text-sm text-muted-foreground hover:text-foreground transition-colors"
             >
               Didn't receive the email? Try again
             </button>
           </CardFooter>
         )}
       </Card>
     </div>
   );
 }