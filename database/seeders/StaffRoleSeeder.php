<?php

namespace Database\Seeders;

use App\Models\StaffRole;
use Illuminate\Database\Seeder;

class StaffRoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            [
                'name' => 'Owner',
                'discord_role_id' => '1576277006893457458',
                'sort_order' => 1,
            ],
            [
                'name' => 'Admin / Developer',
                'discord_role_id' => '1559236280750186548',
                'sort_order' => 2,
            ],
            [
                'name' => 'Moderator',
                'discord_role_id' => '1559236178250186548',
                'sort_order' => 3,
            ],
            [
                'name' => 'Creative',
                'discord_role_id' => '1559236250735616110',
                'sort_order' => 4,
            ],
            [
                'name' => 'Event Team',
                'discord_role_id' => '1559236262865404014',
                'sort_order' => 5,
            ],
            [
                'name' => 'Event Host',
                'discord_role_id' => '1558722478497472562',
                'sort_order' => 6,
            ],
            [
                'name' => 'Public Relationship',
                'discord_role_id' => '1573961771163717663',
                'sort_order' => 7,
            ],
        ];

        foreach ($roles as $role) {
            StaffRole::updateOrCreate(
                ['discord_role_id' => $role['discord_role_id']],
                [
                    'name' => $role['name'],
                    'sort_order' => $role['sort_order'],
                    'is_active' => true,
                ]
            );
        }
    }
}
