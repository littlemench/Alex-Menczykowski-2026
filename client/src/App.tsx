import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import WorkIndex from "@/pages/WorkIndex";
import PlayIndex from "@/pages/PlayIndex";
import Links from "@/pages/Links";
import KosignProject from "@/pages/project/Kosign";
import NexusBlack from "@/pages/project/NexusBlack";
import PlatformProject from "@/pages/project/Platform";
import PortalProject from "@/pages/project/Portal";
import Kobalt25Project from "@/pages/play/Kobalt25";
import ListJockeyProject from "@/pages/play/ListJockey";
import ScrollToTop from "@/components/ScrollToTop";
import ExportKosignReview from "@/pages/ExportKosignReview";

function Router() {
  return (
    <>
      <ScrollToTop />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/work" component={WorkIndex} />
        <Route path="/work/kosign" component={KosignProject} />
        <Route path="/work/nexus-black" component={NexusBlack} />
        <Route path="/work/platform" component={PlatformProject} />
        <Route path="/work/portal" component={PortalProject} />
        <Route path="/play" component={PlayIndex} />
        <Route path="/play/kobalt25" component={Kobalt25Project} />
        <Route path="/play/listjockey" component={ListJockeyProject} />
        <Route path="/links" component={Links} />
        <Route path="/export/kosign-review" component={ExportKosignReview} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster />
      <Router />
    </QueryClientProvider>
  );
}

export default App;
