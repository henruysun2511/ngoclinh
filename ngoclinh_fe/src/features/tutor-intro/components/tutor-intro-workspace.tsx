'use client';

import { PageHeader } from '@/components/common/page-header';
import { ErrorState, LoadingState } from '@/components/common/states';
import { useTutorIntroMeQuery } from '../queries/useTutorIntroQuery';
import { TutorIntroEditor } from './tutor-intro-editor';

export function TutorIntroWorkspace() {
  const { data, isLoading, isError, error, refetch } = useTutorIntroMeQuery();

  return (
    <>
      <PageHeader
        eyebrow="TRANG CÁ NHÂN CÔNG KHAI"
        title="Trang giới thiệu gia sư"
        description="Chỉnh sửa toàn bộ nội dung, khóa học, lộ trình, lịch học và ẩn/hiện từng phần trên trang giới thiệu."
      />
      {isLoading ? (
        <LoadingState
          framed
          label="Đang tải trang giới thiệu..."
          description="Hệ thống đang lấy cấu hình trang cá nhân từ sổ giảng dạy."
        />
      ) : isError ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : 'Không thể tải dữ liệu trang giới thiệu.'
          }
          onRetry={() => void refetch()}
        />
      ) : data ? (
        <TutorIntroEditor
          key={data.id ?? 'draft'}
          initialData={data}
        />
      ) : null}
    </>
  );
}
