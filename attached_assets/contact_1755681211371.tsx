import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertContactSchema } from "@shared/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter, MessageCircle } from "lucide-react";

export default function Contact() {
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(insertContactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: ""
    }
  });

  const contactMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/contact", data);
      return response.json();
    },
    onSuccess: () => {
      form.reset();
      toast({
        title: "Success!",
        description: "Your message has been sent successfully. We'll get back to you soon."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: any) => {
    contactMutation.mutate(data);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" data-testid="page-contact">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-custom-gray mb-4" data-testid="text-contact-title">
          Get In Touch
        </h1>
        <p className="text-custom-gray max-w-2xl mx-auto" data-testid="text-contact-description">
          Have a custom order in mind? We'd love to bring your vision to life.
        </p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Contact Information */}
        <div>
          <h2 className="text-xl font-semibold text-custom-gray mb-6" data-testid="text-contact-info-title">
            Contact Information
          </h2>
          <div className="space-y-4">
            <div className="flex items-center">
              <Mail className="text-custom-gray mr-4 h-5 w-5" />
              <span className="text-custom-gray" data-testid="text-email">
                memoryreturns1603@gmail.com
              </span>
            </div>
            <div className="flex items-center">
              <Phone className="text-custom-gray mr-4 h-5 w-5" />
              <span className="text-custom-gray" data-testid="text-phone">
                +91 8270333438
                +91 7094511617
                +91 9940795103
              </span>
            </div>
            <div className="flex items-center">
              <MapPin className="text-custom-gray mr-4 h-5 w-5" />
              <span className="text-custom-gray" data-testid="text-address">
                Veerapathiran pillai street,Idayar street,karaikudi, Tamil Nadu 630001 
              </span>
            </div>
          </div>
          
          <div className="mt-8">
            <h3 className="font-semibold text-custom-gray mb-4" data-testid="text-follow-us">
              Follow Us
            </h3>
            <div className="flex space-x-4">
              <Button variant="ghost" size="sm" className="text-custom-gray hover:text-black" data-testid="button-facebook">
                <Facebook className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="sm" className="text-custom-gray hover:text-black" data-testid="button-instagram">
                <Instagram className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="sm" className="text-custom-gray hover:text-black" data-testid="button-twitter">
                <Twitter className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="sm" className="text-custom-gray hover:text-black" data-testid="button-pinterest">
                <MessageCircle className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Business Hours */}
          <Card className="mt-8 border-gray-200">
            <CardContent className="p-6">
              <h3 className="font-semibold text-custom-gray mb-4" data-testid="text-business-hours">
                Business Hours
              </h3>
              <div className="space-y-2 text-sm text-custom-gray">
                <div className="flex justify-between">
                  <span>Monday - Friday:</span>
                  <span>9:00 AM - 9.00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Saturday:</span>
                  <span>10:00 AM - 9.00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Sunday:</span>
                  <span>Closed</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Contact Form */}
        <Card className="border-gray-200">
          <CardContent className="p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="form-contact">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel data-testid="label-name">Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter your full name"
                          data-testid="input-name"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel data-testid="label-email">Email</FormLabel>
                      <FormControl>
                        <Input 
                          type="email" 
                          placeholder="Enter your email address"
                          data-testid="input-email"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel data-testid="label-subject">Subject</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="What's this about?"
                          data-testid="input-subject"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel data-testid="label-message">Message</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Tell us about your custom order or any questions you have..."
                          rows={5}
                          data-testid="textarea-message"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <Button 
                  type="submit" 
                  className="w-full bg-black text-white hover:bg-custom-gray"
                  disabled={contactMutation.isPending}
                  data-testid="button-send-message"
                >
                  {contactMutation.isPending ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
