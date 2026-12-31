"use client";

import { Pagination } from "@heroui/react";

type PageItem = number | "ellipsis-start" | "ellipsis-end";

function getPageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const items: PageItem[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  if (start > 2) items.push("ellipsis-start");
  for (let p = start; p <= end; p += 1) items.push(p);
  if (end < totalPages - 1) items.push("ellipsis-end");
  items.push(totalPages);
  return items;
}

interface PaginationBarProps {
  page: number;
  totalPages: number;
  total?: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function PaginationBar({
  page,
  totalPages,
  total,
  onPageChange,
  className = "",
}: PaginationBarProps) {
  if (totalPages <= 1) return null;

  return (
    <Pagination className={className}>
      {typeof total === "number" ? (
        <Pagination.Summary>
          Page {page} of {totalPages} · {total} {total === 1 ? "result" : "results"}
        </Pagination.Summary>
      ) : null}
      <Pagination.Content>
        <Pagination.Item>
          <Pagination.Previous
            aria-label="Previous page"
            isDisabled={page <= 1}
            onPress={() => onPageChange(page - 1)}
          >
            <Pagination.PreviousIcon />
          </Pagination.Previous>
        </Pagination.Item>
        {getPageItems(page, totalPages).map((item) =>
          typeof item === "number" ? (
            <Pagination.Item key={item}>
              <Pagination.Link
                aria-label={`Go to page ${item}`}
                isActive={item === page}
                onPress={() => onPageChange(item)}
              >
                {item}
              </Pagination.Link>
            </Pagination.Item>
          ) : (
            <Pagination.Item key={item}>
              <Pagination.Ellipsis />
            </Pagination.Item>
          ),
        )}
        <Pagination.Item>
          <Pagination.Next
            aria-label="Next page"
            isDisabled={page >= totalPages}
            onPress={() => onPageChange(page + 1)}
          >
            <Pagination.NextIcon />
          </Pagination.Next>
        </Pagination.Item>
      </Pagination.Content>
    </Pagination>
  );
}
