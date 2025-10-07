// public/service-worker.js

self.addEventListener('message', event => {
    const data = event.data;

    if (data.action === 'show-start-notification') {
        const { session } = data;
        self.registration.showNotification(`Timer Running: ${session.subject}`, {
            body: `You are studying for ${session.duration} minutes.`,
            icon: '/icon.png',
            tag: 'study-timer-notification',
            actions: [
                { action: 'pause', title: 'Pause' },
                { action: 'stop', title: 'Stop' },
            ]
        });
    } else if (data.action === 'close-notification') {
        self.registration.getNotifications({ tag: 'study-timer-notification' }).then(notifications => {
            notifications.forEach(notification => notification.close());
        });
    }
});

self.addEventListener('notificationclick', event => {
    const notification = event.notification;
    const action = event.action;

    const promise = clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windowClients => {
        if (windowClients.length > 0) {
            const appClient = windowClients[0];
            appClient.focus();

            if (action === 'pause') {
                appClient.postMessage({ type: 'PAUSE_TIMER' });
            } else if (action === 'stop') {
                appClient.postMessage({ type: 'STOP_TIMER' });
            }
        }
    });

    event.waitUntil(promise);
    notification.close();
});