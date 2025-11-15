import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { vaultService } from '../services/vaultService';

export const data = new SlashCommandBuilder()
  .setName('createaccount')
  .setDescription('Create a new vault account')
  .addStringOption(option =>
    option.setName('password')
      .setDescription('Your account password (minimum 4 characters)')
      .setRequired(true)
      .setMinLength(4)
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply({ ephemeral: true });

  try {
    const password = interaction.options.getString('password', true);
    const discordUserId = interaction.user.id;

    const { accountId, account, wasPasswordSetup } = await vaultService.createAccount(discordUserId, password);

    const embed = new EmbedBuilder()
      .setColor(0x00FF00)
      .setTitle(wasPasswordSetup ? '✅ Password Set Successfully!' : '✅ Account Created Successfully!')
      .setDescription(
        wasPasswordSetup
          ? 'Your password has been set for your admin-created account. **Keep your credentials safe!**'
          : 'Your vault account has been created. **Keep your credentials safe!**'
      )
      .addFields(
        { name: '🆔 Account ID', value: `\`${accountId}\``, inline: false },
        { name: '💰 Current Balance', value: `${account.balance} RBX`, inline: true },
        { name: '📅 Created', value: new Date(account.createdAt).toLocaleString(), inline: true }
      )
      .setFooter({ text: 'Use /checkmoney to view your balance' })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    const errorEmbed = new EmbedBuilder()
      .setColor(0xFF0000)
      .setTitle('❌ Error')
      .setDescription(error instanceof Error ? error.message : 'Failed to create account')
      .setTimestamp();

    await interaction.editReply({ embeds: [errorEmbed] });
  }
}
