import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import ThankYou from "@/pages/ThankYou";
import Blog from "@/pages/Blog";
import BlogPost from "@/pages/BlogPost";
import TestimonialsPage from "@/pages/TestimonialsPage";
import FAQPage from "@/pages/FAQPage";
import AboutPage from "@/pages/AboutPage";
import PromotionalProducts from "@/pages/PromotionalProducts";
import CompanyStores from "@/pages/CompanyStores";
import BrandedApparel from "@/pages/BrandedApparel";
import TradeShowProducts from "@/pages/TradeShowProducts";
import PrintingPackaging from "@/pages/PrintingPackaging";
import AwardsRecognition from "@/pages/AwardsRecognition";
import CorporateGifting from "@/pages/CorporateGifting";
import IndustryPage from "@/pages/IndustryPage";
import IndustriesHub from "@/pages/IndustriesHub";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:slug" component={BlogPost} />
      <Route path="/testimonials" component={TestimonialsPage} />
      <Route path="/faq" component={FAQPage} />
      <Route path="/about" component={AboutPage} />
      <Route path="/promotional-products" component={PromotionalProducts} />
      <Route path="/company-stores" component={CompanyStores} />
      <Route path="/branded-apparel" component={BrandedApparel} />
      <Route path="/trade-show-products" component={TradeShowProducts} />
      <Route path="/printing-packaging" component={PrintingPackaging} />
      <Route path="/printing-signage">{() => { window.location.replace("/printing-packaging"); return null; }}</Route>
      <Route path="/awards-recognition" component={AwardsRecognition} />
      <Route path="/corporate-gifting" component={CorporateGifting} />
      <Route path="/industries" component={IndustriesHub} />
      <Route path="/industries/:slug" component={IndustryPage} />
      <Route path="/employee-gifts-recognition">{() => { window.location.replace("/awards-recognition"); return null; }}</Route>
      <Route path="/trending">{() => { window.location.replace("/blog"); return null; }}</Route>
      <Route path="/trending/:slug">{() => { window.location.replace("/blog"); return null; }}</Route>
      <Route path="/thank-you" component={ThankYou} />
      <Route component={NotFound} />
    </Switch>
  );
}

// Also used by src/entry-server.tsx to pre-render pages at build time.
export { Router as Routes };

function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
