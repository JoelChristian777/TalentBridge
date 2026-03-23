'use client';
import { useParams } from 'next/navigation';
import { JobForm } from '@/components/recruiter/JobForm';

export default function EditJobPage() {
  const { id } = useParams<{ id: string }>();
  return <JobForm jobId={id} isEdit />;
}
