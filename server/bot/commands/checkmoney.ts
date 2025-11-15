import { 
  SlashCommandBuilder, 
  ChatInputCommandInteraction, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle 
} from 'discord.js';
import { vaultService } from '../services/vaultService';

export const data = new SlashCommandBuilder()
  .setName('checkmoney')
  .setDescription('Check your vault balance')
  .addStringOption(option =>
    option.setName('accountid')
      .setDescription('Your account ID')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('password')
      .setDescription('Your account password')
      .setRequired(true)
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply({ ephemeral: true });

  try {
    const accountId = interaction.options.getString('accountid', true);
    const password = interaction.options.getString('password', true);

    const account = await vaultService.validateCredentials(accountId, password);

    if (!account) {
      const errorEmbed = new EmbedBuilder()
        .setColor(0xFF0000)
        .setTitle('❌ Invalid Credentials')
        .setDescription('The account ID or password is incorrect. Please try again.')
        .setTimestamp();

      await interaction.editReply({ embeds: [errorEmbed] });
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(0x00A8FF)
      .setTitle('💰 Vault Balance')
      .setDescription(`Account: \`${accountId}\``)
      .addFields(
        { name: '💵 Current Balance', value: `**${account.balance} RBX**`, inline: true },
        { name: '📅 Account Created', value: new Date(account.createdAt).toLocaleString(), inline: true }
      )
      .setFooter({ text: 'Use the buttons below to deposit or withdraw' })
      .setTimestamp();

    const row = new ActionRowBuilder<ButtonBuilder>()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('withdraw_money')
          .setLabel('💸 Withdraw Money')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId('deposit_money')
          .setLabel('💰 Deposit Money')
          .setStyle(ButtonStyle.Success)
      );

    await interaction.editReply({ embeds: [embed], components: [row] });
  } catch (error) {
    const errorEmbed = new EmbedBuilder()
      .setColor(0xFF0000)
      .setTitle('❌ Error')
      .setDescription(error instanceof Error ? error.message : 'Failed to check balance')
      .setTimestamp();

    await interaction.editReply({ embeds: [errorEmbed] });
  }
}
