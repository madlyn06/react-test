import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import type { User } from '~/types/users'
import { useForm } from 'react-hook-form'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '~/components/ui/form'
import { useEffect } from 'react'
import { Textarea } from '../ui/textarea'
import { generateId } from '~/lib/utils'

interface UserModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user?: User | null
  onSave: (userData: User) => void
}

export function UserModal({ open, onOpenChange, user, onSave }: UserModalProps) {
  const form = useForm<User>({
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || '',
      language: user?.language || '',
      version: user?.version || 0,
      state: user?.state || '',
      createdAt: user?.createdAt || new Date().toISOString().slice(0, 19).replace('T', ' ')
    }
  })

  useEffect(() => {
    if (user) {
      form.reset(user)
    }
  }, [form, user])

  const onSubmit = form.handleSubmit((data) => {
    const id = user?.id || generateId()
    onSave({ ...data, id })
    onOpenChange(false)
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[425px]'>
        <DialogHeader>
          <DialogTitle>{user ? 'Edit User' : 'Add New User'}</DialogTitle>
          <DialogDescription>
            {user ? 'Make changes to the user information.' : 'Add a new user to the table.'}
          </DialogDescription>
        </DialogHeader>
        <div className='grid gap-4 py-4'>
          <Form {...form}>
            <form onSubmit={onSubmit} id='user-form' className='space-y-8'>
              <FormField
                control={form.control}
                name='name'
                rules={{ required: 'Name is required' }}
                render={({ field }) => (
                  <FormItem className=''>
                    <FormLabel className='text-right'>Name</FormLabel>
                    <FormControl>
                      <Input placeholder='Enter name' {...field} className='col-span-3' />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='bio'
                rules={{ required: 'Bio is required' }}
                render={({ field }) => (
                  <FormItem className=''>
                    <FormLabel className='text-right'>Bio</FormLabel>
                    <FormControl>
                      <Textarea placeholder='Enter bio' {...field} className='col-span-3' />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='language'
                rules={{ required: 'Language is required' }}
                render={({ field }) => (
                  <FormItem className=''>
                    <FormLabel className='text-right'>Language</FormLabel>
                    <FormControl>
                      <Input placeholder='Enter language' {...field} className='col-span-3' />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='version'
                rules={{ required: 'Version is required' }}
                render={({ field }) => (
                  <FormItem className=''>
                    <FormLabel className='text-right'>Version</FormLabel>
                    <FormControl>
                      <Input placeholder='Enter language' {...field} className='col-span-3' />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='state'
                render={({ field }) => (
                  <FormItem className=''>
                    <FormLabel className='text-right'>State</FormLabel>
                    <FormControl>
                      <Input placeholder='Enter state' {...field} className='col-span-3' />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type='submit' form='user-form'>
            {user ? 'Save Changes' : 'Add User'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
