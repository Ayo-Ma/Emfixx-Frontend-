"use client"

import { useToast } from "../../components/ui/form/lib/ToastProvider";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { PlusIcon } from "lucide-react";


// Page for app\administration\approval-workflows
export const Page: React.FC = () => {

  const { push } = useToast();

    const openCreate = () => {
    push({ type: "info", message: "Create Workflow not yet implemented" });
  };

   return (
       

        <DashboardLayout
       navbarTitle="Approval Workflows"
       navbarButtonText={"Add New Workflow"}
        navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
        navbarButtonClick={openCreate}
        >
           <div className="flex flex-col w-full gap-4 py-2 h-fit"></div>

        </DashboardLayout>   
          
    
     );
}

export default Page;
