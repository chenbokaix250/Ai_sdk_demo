import { ApiKeyForm } from '@/components/settings/api-key-form'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default function SettingsPage() {
  return (
    <div className="container max-w-2xl py-8">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <div className="space-y-6">
        <ApiKeyForm />

        <Card>
          <CardHeader>
            <CardTitle>About</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              AI Chat Assistant - A smart software engineering assistant powered by MiniMax.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}