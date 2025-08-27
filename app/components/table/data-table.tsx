import * as React from 'react'
import {
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'
import { Plus, Search, Loader2 } from 'lucide-react'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { useTableData } from '~/hooks/useTableData'
import type { User } from '~/types/users'
import { UserModal } from './user-modal'
import { columns } from './user.columns'

export function CustomerDataTable() {
  const [query, setQuery] = React.useState('')
  const { data, isLoading, isValidating, error, hasMore, sentinelRef, saveEdit, addUser, reset } = useTableData({
    initialPageSize: 10,
    filterPredicate: React.useCallback(
      (item: User) => (query ? item.name?.toLowerCase().includes(query.toLowerCase()) : true),
      [query]
    )
  })
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [editingUser, setEditingUser] = React.useState<User | null>(null)

  const handleAddUser = () => {
    setEditingUser(null)
    setIsModalOpen(true)
  }

  const handleEditUser = (user: User) => {
    setEditingUser(user)
    setIsModalOpen(true)
  }

  const handleSaveUser = (userData: User) => {
    if (editingUser) {
      saveEdit(editingUser.id, userData)
    } else {
      addUser(userData)
    }
  }

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection
    },
    manualPagination: true,
    pageCount: -1
  })

  if (error) {
    return (
      <div className='w-full flex items-center justify-center py-8'>
        <div className='text-center'>
          <p className='text-red-600 mb-2'>Failed to load data</p>
          <p className='text-sm text-muted-foreground'>Please try refreshing the page</p>
        </div>
      </div>
    )
  }

  return (
    <div className='w-full'>
      {/* Header */}
      <div className='flex items-center justify-between py-4 border-b'>
        <div className='flex items-center gap-4 ml-4'>
          <div className='flex items-center gap-2'>
            <span className='font-medium'>Table name</span>
          </div>
        </div>

        <div className='flex items-center gap-2'>
          <Button variant='outline' className='cursor-pointer' size='sm' onClick={handleAddUser}>
            <Plus className='h-4 w-4 mr-2' />
            Add row
          </Button>

          <div className='relative'>
            <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
            <Input
              placeholder='Search'
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                reset()
              }}
              className='pl-9 w-[200px] text-start'
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className='rounded-md border mt-4'>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id} className='text-xs font-medium text-muted-foreground text-start'>
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading && data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className='h-24 text-center'>
                  <div className='flex items-center justify-center gap-2'>
                    <Loader2 className='h-4 w-4 animate-spin' />
                    Loading data...
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              <>
                {table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                    className='hover:bg-muted/50 cursor-pointer'
                    onDoubleClick={() => handleEditUser(row.original)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                    ))}
                  </TableRow>
                ))}
                {hasMore && (
                  <TableRow>
                    <TableCell colSpan={columns.length} className='h-16 text-center'>
                      <div ref={sentinelRef} className='flex items-center justify-center gap-2'>
                        {isValidating ? (
                          <>
                            <Loader2 className='h-4 w-4 animate-spin' />
                            Loading more...
                          </>
                        ) : (
                          <span className='text-muted-foreground'>Scroll to load more</span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </>
            ) : (
              <>
                {hasMore ? (
                  <TableRow>
                    <TableCell colSpan={columns.length} className='h-16 text-center'>
                      <div ref={sentinelRef} className='flex items-center justify-center gap-2'>
                        {isValidating ? (
                          <>
                            <Loader2 className='h-4 w-4 animate-spin' />
                            Loading more...
                          </>
                        ) : (
                          <span className='text-muted-foreground'>Scroll to load more matches…</span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className='h-24 text-center'>
                      No results.
                    </TableCell>
                  </TableRow>
                )}
              </>
            )}
          </TableBody>
        </Table>
      </div>
      <UserModal open={isModalOpen} onOpenChange={setIsModalOpen} user={editingUser} onSave={handleSaveUser} />
    </div>
  )
}
