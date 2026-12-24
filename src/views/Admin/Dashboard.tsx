import React, { useMemo, useState } from 'react'
import { FiRefreshCw } from 'react-icons/fi'
import { useMatch } from 'react-router-dom'
import Typography from '../../components/Ui/Typography'
import { Button } from '../../components/shadcn/button'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../../components/shadcn/tabs'
import ContentTab from './ContentTab'
import InstallationsTab from './InstallationsTab'
import OverviewTab from './OverviewTab'
import { DashboardContext } from './useAdminData'
import UserPage from './UserPage'
import UsersTab from './UsersTab'

const tabs = [
  { id: 'overview', label: 'Panoramica', content: <OverviewTab /> },
  {
    id: 'installations',
    label: 'Installazioni',
    content: <InstallationsTab />,
  },
  { id: 'content', label: 'Contenuti', content: <ContentTab /> },
  { id: 'users', label: 'Utenti', content: <UsersTab /> },
]

const Dashboard: React.FC<{ onDenied: () => void }> = ({ onDenied }) => {
  const userId = useMatch('/animio/admin/users/:userId')?.params.userId
  const [firstTab] = useState(userId ? 'users' : 'overview')
  const [version, setVersion] = useState(0)
  const context = useMemo(() => ({ version, onDenied }), [version, onDenied])

  return (
    <DashboardContext value={context}>
      {userId && <UserPage key={userId} userId={userId} />}
      {/* Only hidden on the page of a user, to find the list as it was left. */}
      <div hidden={!!userId}>
        <div className="flex items-center justify-between gap-4 mb-6">
          <Typography variant="h1" bold className="text-3xl">
            Dashboard
          </Typography>
          <Button variant="outline" onClick={() => setVersion(version + 1)}>
            <FiRefreshCw aria-hidden />
            Aggiorna
          </Button>
        </div>
        {/* Each section loads its data when it is opened. */}
        <Tabs defaultValue={firstTab} className="gap-6">
          <TabsList className="w-full sm:w-fit group-data-horizontal/tabs:h-10">
            {tabs.map(({ id, label }) => (
              <TabsTrigger key={id} value={id} className="sm:px-4">
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map(({ id, content }) => (
            <TabsContent key={id} value={id}>
              {content}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </DashboardContext>
  )
}

export default Dashboard
