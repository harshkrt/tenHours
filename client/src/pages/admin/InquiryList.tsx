import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import API from "@/api/axiosConfig";
import { getErrorMessage } from "@/lib/utils";
import { useToast } from "../../hooks/use-toast";
import { IInquiry as InquiryType } from "@/types";
import { Building2 } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Loader2, MessageSquare, Phone } from "lucide-react";

const InquiryList = () => {
  const [inquiries, setInquiries] = useState<InquiryType[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState("");
  const [updatingInquiryId, setUpdatingInquiryId] = useState<string | null>(
    null
  );

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get("/inquiries");
      setInquiries(data);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: getErrorMessage(error),
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const handleStatusUpdate = async (inquiryId: string, userId: string, newStatus: 'approved' | 'rejected') => {
    setUpdatingInquiryId(inquiryId);
    try {
        await API.put(`/inquiries/${inquiryId}`, { status: newStatus });

        if (newStatus === 'approved') {
            await API.put(`/users/${userId}`, { role: 'wholesaler' });
        }

        setInquiries(currentInquiries => currentInquiries.map(inq => inq._id === inquiryId ? {...inq, status: newStatus } : inq ));
        toast({title: "Success", description: `Inquiry has been ${newStatus}. User role updated of approved`});
    } catch (error) {
        toast({variant: "destructive", title: "Update failed", description: getErrorMessage(error)});
    } finally {
        setUpdatingInquiryId(null);
    }
  }

  const getStatusBadgeVariant = (status: InquiryType["status"]) => {
    switch (status) {
      case "approved":
        return "default";
      case "pending":
        return "secondary";
      case "rejected":
        return "destructive";
      default:
        return "outline";
    }
  };

  const viewMessage = (message: string) => {
    setSelectedMessage(message);
    setIsMessageDialogOpen(true);
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-16 w-16 animate-spin" />
      </div>
    );

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Wholesale Inquiries</CardTitle>
          <CardDescription>
            Review applications from users wanting to become wholesale partners.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Applicant</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Gstin</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inquiries.length > 0 ? (
                inquiries.map((inquiry) => (
                  <TableRow key={inquiry._id}>
                    <TableCell className="font-medium">
                      <div>{inquiry.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {inquiry.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Link
                        to={`/product/${inquiry.productId}`}
                        className="hover:underline"
                      >
                        {inquiry.productName}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Phone className="inline-block h-4 w-4 mr-1" />
                      {inquiry.phone}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      <Building2 className="inline-block h-4 w-4 mr-2 mb-2 text-muted-foreground" />
                      {inquiry.gstin}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={getStatusBadgeVariant(inquiry.status)}
                        className="capitalize"
                      >
                        {inquiry.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {inquiry.status === "pending" ? (
                        <div className="flex gap-2 justify-end">
                          {updatingInquiryId === inquiry._id ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                          ) : (
                            <>
                              <Button
                                size="sm"
                                onClick={() =>
                                  handleStatusUpdate(inquiry._id, inquiry.user._id, "approved")
                                }
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() =>
                                  handleStatusUpdate(inquiry._id, inquiry.user._id, "rejected")
                                }
                              >
                                Reject
                              </Button>
                            </>
                          )}
                        </div>
                      ) : (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {inquiry.message && (
                              <DropdownMenuItem
                                onClick={() => viewMessage(inquiry.message!)}
                              >
                                <MessageSquare className="mr-2 h-4 w-4" />
                                View Message
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">
                    No inquiries found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog for viewing long messages */}
      <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Applicant Message</DialogTitle>
            <DialogDescription className="pt-4 text-foreground whitespace-pre-wrap">
              {selectedMessage}
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default InquiryList;
